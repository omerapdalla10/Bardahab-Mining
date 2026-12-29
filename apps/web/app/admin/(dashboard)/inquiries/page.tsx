"use client";

import { AdminSkeleton } from "@/components/admin/AdminSkeleton";
import { useEffect, useState } from "react";
import { AREA_LABELS, AREAS_OF_INTEREST, INQUIRY_STATUSES, type InquiryStatus } from "@bardahab/shared";
import { apiFetch } from "@/lib/admin/api";
import { useCurrentUser } from "@/lib/admin/useCurrentUser";

interface InquiryNote {
  text: string;
  author: string;
  at: string;
}

interface InquiryRow {
  _id: string;
  reference: string;
  receivedAt: string;
  fullName: string;
  company: string | null;
  email: string | null;
  phone: string | null;
  area: (typeof AREAS_OF_INTEREST)[number];
  message: string;
  status: InquiryStatus;
  assignedTo: string | null;
  notes: InquiryNote[];
}

export default function InquiriesPage() {
  const user = useCurrentUser();
  const [loaded, setLoaded] = useState(false);
  const [status, setStatus] = useState<InquiryStatus | "">("");
  const [area, setArea] = useState<(typeof AREAS_OF_INTEREST)[number] | "">("");
  const [search, setSearch] = useState(() =>
    typeof window === "undefined" ? "" : (new URLSearchParams(window.location.search).get("search") ?? ""),
  );
  const [rows, setRows] = useState<InquiryRow[]>([]);
  const [total, setTotal] = useState(0);
  const [selected, setSelected] = useState<InquiryRow | null>(null);
  const [noteText, setNoteText] = useState("");
  const [loading, setLoading] = useState(false);

  async function load() {
    setLoading(true);
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (area) params.set("area", area);
    if (search) params.set("search", search);
    try {
      const result = await apiFetch<{ inquiries: InquiryRow[]; total: number }>(
        `/admin/inquiries?${params.toString()}`,
      );
      setRows(result.inquiries);
      setTotal(result.total);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load().finally(() => setLoaded(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, area]);

  async function updateSelected(patch: Partial<Pick<InquiryRow, "status" | "assignedTo">>) {
    if (!selected) return;
    const result = await apiFetch<{ inquiry: InquiryRow }>(`/admin/inquiries/${selected._id}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
    setSelected(result.inquiry);
    load();
  }

  async function addNote() {
    if (!selected || !noteText.trim()) return;
    const result = await apiFetch<{ inquiry: InquiryRow }>(`/admin/inquiries/${selected._id}/notes`, {
      method: "POST",
      body: JSON.stringify({ text: noteText }),
    });
    setSelected(result.inquiry);
    setNoteText("");
  }

  async function deleteSelected() {
    if (!selected) return;
    if (!confirm(`Delete inquiry ${selected.reference}? This cannot be undone.`)) return;
    await apiFetch(`/admin/inquiries/${selected._id}`, { method: "DELETE" });
    setSelected(null);
    load();
  }

  const isAdmin = user && user.role === "administrator";

  if (!loaded) return <AdminSkeleton kind="table" />;

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="admin-title">Inquiries</h1>
        {isAdmin && (
          <a
            href={`/api/admin/inquiries/export${status ? `?status=${status}` : ""}`}
            className="admin-btn-secondary"
          >
            Export CSV
          </a>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => setStatus(e.target.value as InquiryStatus | "")}
          className="admin-field"
        >
          <option value="">All statuses</option>
          {INQUIRY_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by area"
                value={area}
          onChange={(e) => setArea(e.target.value as (typeof AREAS_OF_INTEREST)[number] | "")}
          className="admin-field"
        >
          <option value="">All areas</option>
          {AREAS_OF_INTEREST.map((a) => (
            <option key={a} value={a}>
              {AREA_LABELS[a]}
            </option>
          ))}
        </select>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            load();
          }}
          className="flex gap-2"
        >
          <input
            aria-label="Search"
                value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, company, email, reference"
            className="w-80 max-w-full admin-field"
          />
          <button type="submit" className="admin-btn-secondary">
            Search
          </button>
        </form>
      </div>

      <div className="mt-4 admin-card overflow-x-auto">
        <table className="admin-table w-full text-left text-sm">
          <thead>
            <tr className="border-b border-graphite/15">
              <th className="p-3">Reference</th>
              <th className="p-3">Received</th>
              <th className="p-3">Name</th>
              <th className="p-3">Area</th>
              <th className="p-3">Status</th>
              <th className="p-3">Assigned</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row._id}
                onClick={() => setSelected(row)}
                className="cursor-pointer border-b border-graphite/10 hover:bg-ivory"
              >
                <td className="p-3 font-medium">{row.reference}</td>
                <td className="p-3">{new Date(row.receivedAt).toLocaleString()}</td>
                <td className="p-3">{row.fullName}</td>
                <td className="p-3">{AREA_LABELS[row.area]}</td>
                <td className="p-3">
                  <span
                    className={`whitespace-nowrap rounded px-2 py-0.5 text-xs font-medium ${row.status === "New" ? "bg-gold/20" : "bg-graphite/10"}`}
                  >
                    {row.status}
                  </span>
                </td>
                <td className="p-3">{row.assignedTo ?? "—"}</td>
              </tr>
            ))}
            {!loading && rows.length === 0 && (
              <tr>
                <td className="p-3 text-graphite/80" colSpan={6}>
                  No inquiries match.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-sm text-graphite/80">{total} total</p>

      {selected && (
        <div
          className="fixed inset-0 flex items-center justify-end bg-black/30"
          onClick={() => setSelected(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-xl"
          >
            <div className="flex items-start justify-between">
              <h2 className="font-heading text-xl font-semibold">{selected.reference}</h2>
              <button type="button" onClick={() => setSelected(null)} className="text-graphite/80">
                Close
              </button>
            </div>

            <dl className="mt-4 space-y-2 text-sm">
              <div>
                <dt className="text-graphite/80">From</dt>
                <dd>
                  {selected.fullName}
                  {selected.company ? ` (${selected.company})` : ""}
                </dd>
              </div>
              <div>
                <dt className="text-graphite/80">Contact</dt>
                <dd>{selected.email ?? selected.phone ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-graphite/80">Area</dt>
                <dd>{AREA_LABELS[selected.area]}</dd>
              </div>
              <div>
                <dt className="text-graphite/80">Message</dt>
                <dd className="whitespace-pre-wrap">{selected.message}</dd>
              </div>
            </dl>

            <div className="mt-4 flex flex-wrap gap-2">
              <select
                aria-label="Status"
                value={selected.status}
                onChange={(e) => updateSelected({ status: e.target.value as InquiryStatus })}
                className="admin-field"
              >
                {INQUIRY_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <input
                aria-label="Assign to"
                defaultValue={selected.assignedTo ?? ""}
                placeholder="Assign to (email)"
                onBlur={(e) => updateSelected({ assignedTo: e.target.value || null })}
                className="admin-field"
              />
              {isAdmin && (
                <button
                  type="button"
                  onClick={deleteSelected}
                  className="rounded-sm border border-red-700 px-3 py-1.5 text-sm text-red-700"
                >
                  Delete
                </button>
              )}
            </div>

            <div className="mt-6">
              <h3 className="font-medium">Notes</h3>
              <ul className="mt-2 space-y-2 text-sm">
                {selected.notes.map((note, i) => (
                  <li key={i} className="rounded-sm border border-graphite/15 p-2">
                    <p>{note.text}</p>
                    <p className="mt-1 text-xs text-graphite/80">
                      {note.author} &middot; {new Date(note.at).toLocaleString()}
                    </p>
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex gap-2">
                <input
                  aria-label="Note"
                value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Add a note"
                  className="flex-1 admin-field"
                />
                <button
                  type="button"
                  onClick={addNote}
                  className="admin-btn"
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
