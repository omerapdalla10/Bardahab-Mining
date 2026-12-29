"use client";

import { AdminSkeleton } from "./AdminSkeleton";
import Link from "next/link";
import { useEffect, useState } from "react";
import { PAGE_FIELDS, type Page, type PageContentValues, type PageSection } from "@bardahab/shared";
import { apiFetch, ApiError } from "@/lib/admin/api";
import { FieldGroups } from "./FieldEditor";
import { ListControls } from "./ListControls";
import { MediaPicker } from "./MediaPicker";
import { SECTION_LABELS, SectionEditor } from "./sections/SectionEditor";

interface Draft {
  seoTitle: string;
  seoDescription: string;
  socialImage?: string;
  sections: PageSection[];
  content?: PageContentValues;
}

interface PageDoc {
  slug: string;
  menuLabel: string;
  draft: Draft;
  published: Page | null;
  publishedAt: string | null;
}

interface VersionRow {
  version: number;
  publishedBy: string;
  publishedAt: string;
}

// These pages have their own design, which starts from the opening text block.
const FIXED_INTRO = ["about", "our-business", "minerals", "operations", "governance", "contact"];

const NEW_SECTIONS: Partial<Record<PageSection["type"], () => PageSection>> = {
  richText: () => ({ type: "richText", heading: "New section", body: [{ type: "paragraph", text: "Your text." }] }),
  twoColumn: () => ({ type: "twoColumn", left: { heading: "Left heading", body: "Text." }, right: { heading: "Right heading", body: "Text." } }),
  valueList: () => ({ type: "valueList", heading: "New cards", values: [{ title: "New card", body: "Description" }] }),
  documentList: () => ({ type: "documentList", heading: "Documents", documents: [] }),
  team: () => ({ type: "team", heading: "Our team", members: [] }),
};

const HINTS: Record<string, string> = {
  operations: "Each text section shows as an activity with its own photo.",
  governance: "Each heading in a text section, and each card list, becomes a topic in the side menu.",
  "our-business": "Each division also has its own screen in the menu on the left.",
};

export function PageEditor({ slug, part }: { slug: string; part?: string }) {
  const [doc, setDoc] = useState<PageDoc | null>(null);
  const [saved, setSaved] = useState("");
  const [versions, setVersions] = useState<VersionRow[]>([]);
  const [status, setStatus] = useState<"idle" | "saving" | "publishing">("idle");
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);
  const dirty = doc !== null && JSON.stringify(doc.draft) !== saved;

  function received(page: PageDoc) {
    setDoc(page);
    setSaved(JSON.stringify(page.draft));
  }

  const fail = (err: unknown) =>
    setMessage({ text: err instanceof ApiError ? err.message : "Something went wrong.", error: true });

  async function loadVersions() {
    const result = await apiFetch<{ versions: VersionRow[] }>(`/admin/pages/${slug}/versions`);
    setVersions(result.versions);
  }

  useEffect(() => {
    apiFetch<{ page: PageDoc }>(`/admin/pages/${slug}`)
      .then((r) => received(r.page))
      .then(loadVersions)
      .catch(fail);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  // Warn before unsaved work is lost: closing the tab, or clicking a menu link.
  useEffect(() => {
    if (!dirty) return;
    const onUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element).closest("a[href]");
      if (!link || link.getAttribute("target") === "_blank") return;
      if (!confirm("You have unsaved changes on this page. Leave without saving?")) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", onUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [dirty]);

  if (!doc) return message ? <p role="alert">{message.text}</p> : <AdminSkeleton kind="editor" />;

  const patch = (next: Partial<Draft>) => setDoc((prev) => (prev ? { ...prev, draft: { ...prev.draft, ...next } } : prev));
  const sections = doc.draft.sections;
  const isSite = slug === "site";
  const groups = (PAGE_FIELDS[slug] ?? []).filter((g) => g.part === part);
  const title = part ? (groups[0]?.title ?? part) : doc.menuLabel;
  const livePath = slug === "home" || isSite ? "/" : part ? `/${slug}/${part}` : `/${slug}`;

  async function save(): Promise<boolean> {
    if (!doc) return false;
    try {
      const result = await apiFetch<{ page: PageDoc }>(`/admin/pages/${slug}`, { method: "PATCH", body: JSON.stringify(doc.draft) });
      received(result.page);
      return true;
    } catch (err) {
      fail(err);
      return false;
    }
  }

  async function saveDraft() {
    setStatus("saving");
    setMessage(null);
    if (await save()) setMessage({ text: "Draft saved. Visitors see it after you publish." });
    setStatus("idle");
  }

  async function publish() {
    setStatus("publishing");
    setMessage(null);
    // What is on screen is what goes live, so unsaved edits are saved first.
    if (!dirty || (await save())) {
      try {
        const result = await apiFetch<{ page: PageDoc }>(`/admin/pages/${slug}/publish`, { method: "POST" });
        received(result.page);
        setMessage({ text: "Published. The website updates within a few minutes." });
        await loadVersions();
      } catch (err) {
        fail(err);
      }
    }
    setStatus("idle");
  }

  async function restore(version: number) {
    if (!confirm(`Restore version ${version} into the draft? You can review it before publishing.`)) return;
    try {
      const result = await apiFetch<{ page: PageDoc }>(`/admin/pages/${slug}/restore`, { method: "POST", body: JSON.stringify({ version }) });
      received(result.page);
      setMessage({ text: `Draft restored from version ${version}. Review and publish when ready.` });
    } catch (err) {
      fail(err);
    }
  }

  const locked = (section: PageSection, index: number) =>
    (index === 0 && FIXED_INTRO.includes(slug)) || !(section.type in NEW_SECTIONS || section.type === "initiativeList");

  return (
    <div className="mx-auto max-w-4xl">
      <div className="top-0 z-10 md:sticky -mx-4 border-b border-graphite/8 bg-[#f4f6fa]/95 backdrop-blur px-4 py-3 sm:-mx-8 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="admin-title">{title}</h1>
            <p className="text-sm text-graphite/70">
              {dirty
                ? "Unsaved changes"
                : doc.publishedAt
                  ? `Last published ${new Date(doc.publishedAt).toLocaleString()}`
                  : "Not published yet"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={`/admin/preview/${slug}`} target="_blank" rel="noreferrer" className="admin-btn-secondary">
              Preview saved draft
            </a>
            <a href={livePath} target="_blank" rel="noreferrer" className="admin-btn-secondary">
              View live
            </a>
            <button type="button" onClick={saveDraft} disabled={status !== "idle"} className="admin-btn-secondary">
              {status === "saving" ? "Saving…" : "Save draft"}
            </button>
            <button type="button" onClick={publish} disabled={status !== "idle"} className="admin-btn">
              {status === "publishing" ? "Publishing…" : "Publish"}
            </button>
          </div>
        </div>
        {message && (
          <p
            role={message.error ? "alert" : "status"}
            className={`mt-2 rounded-md border bg-white p-2 text-sm ${message.error ? "border-red-700 text-red-700" : "border-graphite/20"}`}
          >
            {message.text}
          </p>
        )}
      </div>

      {part && (
        <p className="mt-4 text-sm text-graphite/70">
          This division is part of <Link href={`/admin/pages/${slug}`} className="underline">Our Business</Link>, so
          publishing here publishes that whole page.
        </p>
      )}

      {(!isSite || groups.length > 0) && (
        <section className="mt-6 space-y-3">
          <h2 className="admin-card-title">{isSite ? "Shown on every page" : "Headings, buttons and pictures"}</h2>
          {groups.length > 0 ? (
            <FieldGroups groups={groups} content={doc.draft.content ?? {}} onChange={(content) => patch({ content })} />
          ) : (
            <p className="text-sm text-graphite/70">Everything on this page is in the sections below.</p>
          )}
        </section>
      )}

      {!isSite && (
        <section className="mt-8 space-y-3">
          <h2 className="admin-card-title">{part ? "Division text" : "Page sections"}</h2>
          {!part && HINTS[slug] && <p className="text-sm text-graphite/70">{HINTS[slug]}</p>}
          {sections.map((section, i) =>
            part && section.type !== "division" ? null : (
              <SectionEditor
                key={`${i}-${section.type}`}
                section={section}
                onlyDivision={part}
                onChange={(next) => patch({ sections: sections.map((s, n) => (n === i ? next : s)) })}
                controls={
                  part || locked(section, i) ? undefined : (
                    <ListControls
                      items={sections}
                      index={i}
                      name={`${SECTION_LABELS[section.type]} section`}
                      onChange={(next) => {
                        // The fixed opening block must stay first.
                        if (FIXED_INTRO.includes(slug) && next[0] !== sections[0]) return;
                        if (next.length < sections.length && !confirm("Remove this section?")) return;
                        patch({ sections: next });
                      }}
                    />
                  )
                }
              />
            ),
          )}
          {!part && (
            <label className="block text-sm font-medium">
              Add a section
              <select
                value=""
                onChange={(e) => {
                  const make = NEW_SECTIONS[e.target.value as PageSection["type"]];
                  if (make) patch({ sections: [...sections, make()] });
                }}
                className="admin-field mt-1 block w-full sm:w-72"
              >
                <option value="">Choose a type…</option>
                {Object.keys(NEW_SECTIONS).map((type) => (
                  <option key={type} value={type}>
                    {SECTION_LABELS[type as PageSection["type"]]}
                  </option>
                ))}
              </select>
            </label>
          )}
        </section>
      )}

      {!part && !isSite && (
        <section className="mt-8 space-y-3">
          <h2 className="admin-card-title">Search engines and sharing</h2>
          <div className="admin-card space-y-3 p-4">
            <label className="block text-sm font-medium">
              Search title
              <input value={doc.draft.seoTitle} onChange={(e) => patch({ seoTitle: e.target.value })} className="admin-field mt-1 w-full" />
            </label>
            <label className="block text-sm font-medium">
              Search description
              <textarea value={doc.draft.seoDescription} onChange={(e) => patch({ seoDescription: e.target.value })} className="admin-field mt-1 min-h-20 w-full" />
            </label>
            <div className="space-y-2">
              <p className="text-sm font-medium">Picture used when the page is shared</p>
              {doc.draft.socialImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={doc.draft.socialImage} alt="" className="h-28 rounded-md object-cover" />
              ) : (
                <p className="text-sm text-graphite/70">The company logo (default).</p>
              )}
              <div className="flex flex-wrap items-start gap-2">
                <MediaPicker kind="image" buttonLabel="Choose picture" onSelect={(item) => patch({ socialImage: item.url })} />
                {doc.draft.socialImage && (
                  <button type="button" onClick={() => patch({ socialImage: "" })} className="admin-btn-secondary">
                    Use the logo
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {versions.length > 0 && (
        <details className="mt-8">
          <summary className="cursor-pointer font-semibold">Version history</summary>
          <ul className="mt-2 space-y-1 text-sm">
            {versions.map((v) => (
              <li key={v.version} className="admin-card flex items-center justify-between p-2">
                <span>
                  v{v.version} &middot; {v.publishedBy} &middot; {new Date(v.publishedAt).toLocaleString()}
                </span>
                <button type="button" onClick={() => restore(v.version)} className="cursor-pointer underline">
                  Restore
                </button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
