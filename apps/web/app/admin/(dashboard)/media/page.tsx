"use client";

import { AdminSkeleton } from "@/components/admin/AdminSkeleton";
import { useEffect, useRef, useState } from "react";
import { apiFetch, ApiError } from "@/lib/admin/api";

interface MediaRow {
  _id: string;
  kind: "image" | "document";
  url: string;
  bytes: number;
  altText: string | null;
  title: string;
  uploadedAt: string;
}

export default function MediaPage() {
  const [loaded, setLoaded] = useState(false);
  const [media, setMedia] = useState<MediaRow[]>([]);
  const [altText, setAltText] = useState("");
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  async function load() {
    const result = await apiFetch<{ media: MediaRow[] }>("/admin/media");
    setMedia(result.media);
  }

  useEffect(() => {
    load().finally(() => setLoaded(true));
  }, []);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    const file = fileInput.current?.files?.[0];
    if (!file) return;
    setError(null);
    setBusy(true);

    const form = new FormData();
    form.append("file", file);
    form.append("altText", altText);
    form.append("title", title);

    try {
      const response = await fetch("/api/admin/media", { method: "POST", body: form, credentials: "include" });
      const body = await response.json();
      if (!response.ok) throw new ApiError(response.status, body.error?.code ?? "UNKNOWN", body.error?.message ?? "Upload failed.");
      setAltText("");
      setTitle("");
      if (fileInput.current) fileInput.current.value = "";
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this file? Pages using it will show a broken image.")) return;
    await apiFetch(`/admin/media/${id}`, { method: "DELETE" });
    load();
  }

  if (!loaded) return <AdminSkeleton kind="media" />;

  return (
    <div>
      <h1 className="admin-title">Media</h1>

      <form onSubmit={handleUpload} className="mt-4 space-y-2 admin-card p-4">
        <h2 className="font-medium">Upload a file</h2>
        {error && <p className="text-sm text-red-700">{error}</p>}
        <input ref={fileInput} aria-label="File" className="max-w-full" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" required />
        <input
          aria-label="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title"
          className="w-full admin-field"
        />
        <input
          aria-label="Text description"
          value={altText}
          onChange={(e) => setAltText(e.target.value)}
          placeholder="Text description (required for images)"
          className="w-full admin-field"
        />
        <button
          type="submit"
          disabled={busy}
          className="admin-btn"
        >
          {busy ? "Uploading…" : "Upload"}
        </button>
      </form>

      <div className="mt-6 grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {media.map((m) => (
          <div key={m._id} className="admin-card p-3">
            {m.kind === "image" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={m.url} alt={m.altText ?? ""} className="h-32 w-full rounded-sm object-cover" />
            ) : (
              <div className="flex h-32 items-center justify-center rounded-sm bg-ivory text-sm">PDF</div>
            )}
            <p className="mt-2 truncate text-sm font-medium">{m.title}</p>
            <p className="text-xs text-graphite/80">{m.altText ?? "No description"}</p>
            <button type="button" onClick={() => remove(m._id)} className="mt-2 text-xs text-red-700 underline">
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
