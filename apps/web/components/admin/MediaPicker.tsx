"use client";

import { useRef, useState } from "react";
import { apiFetch } from "@/lib/admin/api";

export interface MediaItem {
  _id: string;
  kind: "image" | "document";
  url: string;
  bytes: number;
  altText: string | null;
  title: string;
}

/**
 * Choose a picture or PDF from the library, or upload a new one without leaving
 * the editor. It has no <form> of its own, so it is safe inside another form.
 */
export function MediaPicker({
  kind,
  buttonLabel,
  onSelect,
}: {
  kind: "image" | "document";
  buttonLabel: string;
  onSelect: (item: MediaItem) => void;
}) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<MediaItem[] | null>(null);
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);

  async function toggle() {
    setOpen(!open);
    if (open) return;
    setError(null);
    try {
      const result = await apiFetch<{ media: MediaItem[] }>("/admin/media");
      setItems(result.media.filter((m) => m.kind === kind));
    } catch {
      setError("The library could not be loaded.");
    }
  }

  function choose(item: MediaItem) {
    onSelect(item);
    setOpen(false);
  }

  async function upload() {
    const chosen = file.current?.files?.[0];
    if (!chosen) return setError("Choose a file first.");
    if (kind === "image" && !description.trim()) return setError("Describe the picture for people who cannot see it.");
    setBusy(true);
    setError(null);

    const form = new FormData();
    form.append("file", chosen);
    if (kind === "image") form.append("altText", description);
    form.append("title", description.trim() || chosen.name.replace(/\.[^.]+$/, ""));

    try {
      const response = await fetch("/api/admin/media", { method: "POST", body: form, credentials: "include" });
      const body = await response.json().catch(() => null);
      if (!response.ok) throw new Error(body?.error?.message ?? "Upload failed. The limit is 10 MB.");
      setDescription("");
      choose(body.media as MediaItem);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <button type="button" onClick={toggle} aria-expanded={open} className="admin-btn-secondary">
        {open ? "Close" : buttonLabel}
      </button>

      {open && (
        <div className="mt-3 space-y-4 rounded-lg border border-graphite/15 bg-graphite/5 p-4">
          <div className="space-y-2">
            <p className="text-sm font-semibold">Upload new</p>
            <input
              ref={file}
              type="file"
              aria-label="File to upload"
              className="block max-w-full text-sm"
              accept={kind === "image" ? "image/jpeg,image/png,image/webp" : "application/pdf"}
            />
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              aria-label="Description of the upload"
              placeholder={kind === "image" ? "What the picture shows (required)" : "Document name"}
              className="admin-field w-full"
            />
            <button type="button" onClick={upload} disabled={busy} className="admin-btn">
              {busy ? "Uploading…" : "Upload and use"}
            </button>
          </div>

          {error && (
            <p role="alert" className="text-sm font-medium text-red-700">
              {error}
            </p>
          )}

          {items && items.length > 0 && (
            <div>
              <p className="text-sm font-semibold">Or choose from the library</p>
              <ul className="mt-2 grid max-h-64 grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-4">
                {items.map((item) => (
                  <li key={item._id}>
                    <button
                      type="button"
                      onClick={() => choose(item)}
                      className="admin-card block w-full cursor-pointer overflow-hidden p-2 text-left hover:border-gold"
                    >
                      {kind === "image" && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={item.url} alt="" className="mb-1 h-20 w-full object-cover" />
                      )}
                      <span className="block truncate text-xs font-medium">{item.title}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
