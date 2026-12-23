"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { Page, PageSection } from "@bardahab/shared";
import { apiFetch, ApiError } from "@/lib/admin/api";
import { SectionEditor } from "@/components/admin/sections/SectionEditor";

interface PageDoc {
  _id: string;
  slug: string;
  menuLabel: string;
  draft: { seoTitle: string; seoDescription: string; socialImage?: string; sections: PageSection[] };
  published: Page | null;
  revision: number;
  publishedAt: string | null;
}

interface VersionRow {
  version: number;
  publishedBy: string;
  publishedAt: string;
}

export default function PageEditorPage() {
  const { slug } = useParams<{ slug: string }>();
  const [doc, setDoc] = useState<PageDoc | null>(null);
  const [versions, setVersions] = useState<VersionRow[]>([]);
  const [status, setStatus] = useState<"idle" | "saving" | "publishing">("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [images, setImages] = useState<{ _id: string; kind: string; url: string; title: string }[]>([]);

  async function load() {
    const result = await apiFetch<{ page: PageDoc }>(`/admin/pages/${slug}`);
    setDoc(result.page);
    const v = await apiFetch<{ versions: VersionRow[] }>(`/admin/pages/${slug}/versions`);
    setVersions(v.versions);
  }

  useEffect(() => {
    load();
    apiFetch<{ media: typeof images }>("/admin/media").then((r) => setImages(r.media.filter((m) => m.kind === "image")));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  if (!doc) return <p>Loading…</p>;

  function updateSection(index: number, next: PageSection) {
    setDoc((prev) =>
      prev ? { ...prev, draft: { ...prev.draft, sections: prev.draft.sections.map((s, i) => (i === index ? next : s)) } } : prev,
    );
  }

  async function saveDraft() {
    if (!doc) return;
    setStatus("saving");
    setMessage(null);
    try {
      const result = await apiFetch<{ page: PageDoc }>(`/admin/pages/${slug}`, {
        method: "PATCH",
        body: JSON.stringify(doc.draft),
      });
      setDoc(result.page);
      setMessage("Draft saved.");
    } catch (err) {
      setMessage(err instanceof ApiError ? err.message : "Something went wrong.");
    } finally {
      setStatus("idle");
    }
  }

  async function publish() {
    if (!doc) return;
    setStatus("publishing");
    setMessage(null);
    try {
      const result = await apiFetch<{ page: PageDoc }>(`/admin/pages/${slug}/publish`, { method: "POST" });
      setDoc(result.page);
      setMessage("Published. The public page will update within a few minutes.");
      load();
    } catch (err) {
      setMessage(err instanceof ApiError ? err.message : "Something went wrong.");
    } finally {
      setStatus("idle");
    }
  }

  async function restore(version: number) {
    if (!confirm(`Restore version ${version} into the draft? You can review it before publishing.`)) return;
    const result = await apiFetch<{ page: PageDoc }>(`/admin/pages/${slug}/restore`, {
      method: "POST",
      body: JSON.stringify({ version }),
    });
    setDoc(result.page);
    setMessage(`Draft restored from version ${version}. Review and publish when ready.`);
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl font-semibold">{doc.menuLabel}</h1>
        <div className="flex gap-2">
          <a
            href={`/admin/preview/${doc.slug}`}
            target="_blank"
            rel="noreferrer"
            className="rounded-sm border border-graphite/30 px-3 py-1.5 text-sm"
          >
            Preview saved draft
          </a>
          <a
            href={doc.slug === "home" ? "/" : `/${doc.slug}`}
            target="_blank"
            rel="noreferrer"
            className="rounded-sm border border-graphite/30 px-3 py-1.5 text-sm"
          >
            View live
          </a>
          <button
            type="button"
            onClick={saveDraft}
            disabled={status !== "idle"}
            className="rounded-sm border border-graphite/30 px-3 py-1.5 text-sm disabled:opacity-60"
          >
            {status === "saving" ? "Saving…" : "Save draft"}
          </button>
          <button
            type="button"
            onClick={publish}
            disabled={status !== "idle"}
            className="rounded-sm bg-gold px-3 py-1.5 text-sm font-medium text-graphite disabled:opacity-60"
          >
            {status === "publishing" ? "Publishing…" : "Publish"}
          </button>
        </div>
      </div>

      {message && <p className="mt-3 rounded-sm border border-graphite/20 bg-white p-3 text-sm">{message}</p>}

      <div className="mt-4 grid gap-3 rounded-sm border border-graphite/15 bg-white p-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-graphite/80">SEO title</span>
          <input
            value={doc.draft.seoTitle}
            onChange={(e) => setDoc({ ...doc, draft: { ...doc.draft, seoTitle: e.target.value } })}
            className="w-full rounded-sm border border-graphite/30 px-2 py-1.5 text-sm"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-graphite/80">SEO description</span>
          <input
            value={doc.draft.seoDescription}
            onChange={(e) => setDoc({ ...doc, draft: { ...doc.draft, seoDescription: e.target.value } })}
            className="w-full rounded-sm border border-graphite/30 px-2 py-1.5 text-sm"
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-sm font-medium text-graphite/80">
            Social sharing image (upload new ones under Media)
          </span>
          <select
            value={doc.draft.socialImage ?? ""}
            onChange={(e) => setDoc({ ...doc, draft: { ...doc.draft, socialImage: e.target.value } })}
            className="w-full rounded-sm border border-graphite/30 px-2 py-1.5 text-sm"
          >
            <option value="">Default (company logo)</option>
            {images.map((image) => (
              <option key={image._id} value={image.url}>
                {image.title}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-4 space-y-3">
        {doc.draft.sections.map((section, i) => (
          <SectionEditor key={i} section={section} onChange={(next) => updateSection(i, next)} />
        ))}
      </div>

      {versions.length > 0 && (
        <div className="mt-6">
          <h2 className="font-medium">Version history</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {versions.map((v) => (
              <li key={v.version} className="flex items-center justify-between rounded-sm border border-graphite/15 bg-white p-2">
                <span>
                  v{v.version} &middot; {v.publishedBy} &middot; {new Date(v.publishedAt).toLocaleString()}
                </span>
                <button type="button" onClick={() => restore(v.version)} className="underline">
                  Restore
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
