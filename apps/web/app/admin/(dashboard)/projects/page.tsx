"use client";

import { AdminSkeleton } from "@/components/admin/AdminSkeleton";
import { useEffect, useState } from "react";
import { apiFetch, ApiError } from "@/lib/admin/api";
import { MediaPicker } from "@/components/admin/MediaPicker";
import { useCurrentUser } from "@/lib/admin/useCurrentUser";

interface Content {
  title: string;
  status: string;
  summary: string;
  date: string;
  mediaId: string | null;
}

interface ProjectRow {
  _id: string;
  draft: Content;
  publishedAt: string | null;
}

interface Image {
  _id: string;
  kind: string;
  title: string;
}

const EMPTY: Content = { title: "", status: "", summary: "", date: "", mediaId: null };
const INPUT = "w-full admin-field";

export default function ProjectsPage() {
  const user = useCurrentUser();
  const [loaded, setLoaded] = useState(false);
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [images, setImages] = useState<Image[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState<Content>(EMPTY);
  const [message, setMessage] = useState<string | null>(null);

  async function load() {
    setProjects((await apiFetch<{ projects: ProjectRow[] }>("/admin/projects")).projects);
  }

  useEffect(() => {
    load().finally(() => setLoaded(true));
    apiFetch<{ media: Image[] }>("/admin/media").then((r) => setImages(r.media.filter((m) => m.kind === "image")));
  }, []);

  function reset() {
    setEditing(null);
    setForm(EMPTY);
  }

  async function run(action: () => Promise<unknown>, done: string) {
    setMessage(null);
    try {
      await action();
      await load();
      setMessage(done);
    } catch (err) {
      setMessage(err instanceof ApiError ? err.message : "Something went wrong.");
    }
  }

  function save(e: React.FormEvent) {
    e.preventDefault();
    run(async () => {
      await apiFetch(editing ? `/admin/projects/${editing}` : "/admin/projects", {
        method: editing ? "PATCH" : "POST",
        body: JSON.stringify(form),
      });
      reset();
    }, "Draft saved. Publish it to show it on the Operations page.");
  }

  if (!loaded) return <AdminSkeleton kind="table" />;

  return (
    <div className="max-w-2xl">
      <h1 className="admin-title">Projects</h1>
      {message && <p role="status" className="mt-3 rounded-sm border border-graphite/20 bg-white p-3 text-sm">{message}</p>}
      <a href="/admin/preview/operations" target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm underline">
        Preview saved drafts
      </a>

      <ul className="mt-4 space-y-2">
        {projects.map((p) => (
          <li key={p._id} className="flex items-center justify-between gap-4 admin-card p-3 text-sm">
            <span>
              <strong>{p.draft.title}</strong> &middot; {p.draft.status} &middot; {p.draft.date}
              {!p.publishedAt && " (never published)"}
            </span>
            <span className="flex gap-3">
              <button type="button" className="underline" onClick={() => { setEditing(p._id); setForm(p.draft); }}>
                Edit
              </button>
              <button
                type="button"
                className="underline"
                onClick={() => run(() => apiFetch(`/admin/projects/${p._id}/publish`, { method: "POST" }), "Published.")}
              >
                Publish
              </button>
              {user?.role === "administrator" && (
                <button
                  type="button"
                  className="text-red-700 underline"
                  onClick={() => {
                    if (confirm(`Delete "${p.draft.title}"? It will leave the public site.`))
                      run(() => apiFetch(`/admin/projects/${p._id}`, { method: "DELETE" }), "Deleted.");
                  }}
                >
                  Delete
                </button>
              )}
            </span>
          </li>
        ))}
      </ul>

      <form onSubmit={save} className="mt-6 space-y-3 admin-card p-4">
        <h2 className="font-medium">{editing ? "Edit project" : "Add a project"}</h2>
        {(
          [
            ["title", "Title", "text"],
            ["status", "Status", "text"],
            ["date", "Date", "date"],
          ] as const
        ).map(([key, label, type]) => (
          <label key={key} className="block text-sm font-medium">
            {label}
            <input required type={type} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className={INPUT} />
          </label>
        ))}
        <label className="block text-sm font-medium">
          Summary
          <textarea required value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} className={`${INPUT} min-h-20`} />
        </label>
        <label className="block text-sm font-medium">
          Image
          <select value={form.mediaId ?? ""} onChange={(e) => setForm({ ...form, mediaId: e.target.value || null })} className={INPUT}>
            <option value="">No image</option>
            {images.map((image) => (
              <option key={image._id} value={image._id}>
                {image.title}
              </option>
            ))}
          </select>
        </label>
        <MediaPicker
          kind="image"
          buttonLabel="Upload or browse pictures"
          onSelect={(item) => {
            setImages((all) => (all.some((i) => i._id === item._id) ? all : [item, ...all]));
            setForm((current) => ({ ...current, mediaId: item._id }));
          }}
        />
        <div className="flex gap-3">
          <button type="submit" className="admin-btn">
            Save draft
          </button>
          {editing && (
            <button type="button" onClick={reset} className="text-sm underline">
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
