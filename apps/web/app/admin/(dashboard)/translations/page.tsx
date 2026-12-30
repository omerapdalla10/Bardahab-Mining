"use client";

import { AdminSkeleton } from "@/components/admin/AdminSkeleton";
import { useEffect, useState } from "react";
import { AREA_LABELS, PAGE_FIELDS, type ListRow, type PageContentValues, type PageSection } from "@bardahab/shared";
import { apiFetch, ApiError } from "@/lib/admin/api";
import { SOMALI } from "@/lib/i18n/so";

interface Draft {
  seoTitle: string;
  seoDescription: string;
  sections: PageSection[];
  content?: PageContentValues;
}

const SKIP = new Set(["type", "slug", "href", "url", "inquiryArea", "symbol", "price", "unit", "date", "status_", "id", "translations", "mediaId", "photoUrl", "fileSizeLabel"]);

/** Every piece of wording inside a value: not addresses, codes or numbers. */
function collect(value: unknown, found: Set<string>, key = "") {
  if (typeof value === "string") {
    const text = value.trim();
    if (!SKIP.has(key) && /[A-Za-z]{2}/.test(text) && !/^(\/|https?:|mailto:)|^[a-z0-9-]+$|^\S+@\S+$/.test(text)) found.add(text);
  } else if (Array.isArray(value)) value.forEach((item) => collect(item, found, key));
  else if (value && typeof value === "object") {
    for (const [name, item] of Object.entries(value)) collect(item, found, name);
  }
}

async function loadEverything() {
  const slugs = Object.keys(PAGE_FIELDS);
  const [pages, commodities, projects] = await Promise.all([
    Promise.all(slugs.map((slug) => apiFetch<{ page: { menuLabel: string; draft: Draft } }>(`/admin/pages/${slug}`).then((r) => ({ slug, ...r.page })))),
    apiFetch<{ commodities: { draft: unknown }[] }>("/admin/commodities"),
    apiFetch<{ projects: { draft: { title: string; status: string; summary: string } }[] }>("/admin/projects"),
  ]);

  const found = new Set<string>();
  for (const page of pages) {
    if (page.slug !== "site") collect([page.menuLabel, page.draft.seoTitle, page.draft.seoDescription, page.draft.sections], found);
    for (const field of PAGE_FIELDS[page.slug].flatMap((g) => g.fields)) {
      collect(page.draft.content?.[field.key] ?? field.default, found, field.key);
    }
  }
  collect(commodities.commodities.map((c) => c.draft), found);
  collect(projects.projects.map(({ draft }) => [draft.title, draft.status, draft.summary]), found);
  collect(Object.values(AREA_LABELS), found);

  const site = pages.find((p) => p.slug === "site")!.draft;
  return { sentences: [...found], site };
}

export default function TranslationsPage() {
  const [sentences, setSentences] = useState<string[] | null>(null);
  const [own, setOwn] = useState<Record<string, string>>({});
  const [search, setSearch] = useState("");
  const [missingOnly, setMissingOnly] = useState(false);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);

  const fail = (err: unknown) => setMessage({ text: err instanceof ApiError ? err.message : "Something went wrong.", error: true });

  useEffect(() => {
    loadEverything()
      .then(({ sentences, site }) => {
        const rows = (site.content?.translations ?? []) as ListRow[];
        setOwn(Object.fromEntries(rows.map((row) => [row.en, row.so])));
        setSentences(sentences);
      })
      .catch(fail);
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const somali = (english: string) => own[english] ?? SOMALI[english] ?? "";

  async function publish() {
    setBusy(true);
    setMessage(null);
    try {
      // Read again, so a header or footer edit made meanwhile is not overwritten.
      const { page } = await apiFetch<{ page: { draft: Draft } }>("/admin/pages/site");
      // Only what differs from the built-in wording is stored.
      const translations = Object.entries(own)
        .filter(([en, so]) => so.trim() && so.trim() !== SOMALI[en])
        .map(([en, so]) => ({ en, so: so.trim() }));
      await apiFetch("/admin/pages/site", {
        method: "PATCH",
        body: JSON.stringify({ ...page.draft, content: { ...page.draft.content, translations } }),
      });
      await apiFetch("/admin/pages/site/publish", { method: "POST" });
      setDirty(false);
      setMessage({ text: "Published. The website updates within a few minutes." });
    } catch (err) {
      fail(err);
    }
    setBusy(false);
  }

  if (!sentences) return message ? <p role="alert">{message.text}</p> : <AdminSkeleton kind="rows" />;

  const missing = sentences.filter((s) => !somali(s)).length;
  const query = search.trim().toLowerCase();
  const shown = sentences.filter(
    (s) => (!missingOnly || !somali(s) || s in own) && (s.toLowerCase().includes(query) || somali(s).toLowerCase().includes(query)),
  );

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="admin-title">Translations</h1>
          <p className="mt-1 text-sm text-graphite/70">
            Somali wording for the website. {missing === 0 ? "Everything has a translation." : `${missing} without a translation show in English.`}
          </p>
        </div>
        <button type="button" onClick={publish} disabled={busy || !dirty} className="admin-btn">
          {busy ? "Publishing…" : "Publish"}
        </button>
      </div>
      <p className="mt-2 text-sm text-graphite/70">
        Publishing here also publishes any saved header and footer changes. If you change an English sentence, add its
        Somali again.
      </p>
      {message && (
        <p role={message.error ? "alert" : "status"} className={`admin-card mt-3 p-3 text-sm ${message.error ? "text-red-700" : ""}`}>
          {message.text}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-4">
        <input
          type="search"
          aria-label="Search translations"
          placeholder="Search English or Somali"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="admin-field w-full sm:w-80"
        />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={missingOnly} onChange={(e) => setMissingOnly(e.target.checked)} />
          Only missing
        </label>
      </div>

      <ul className="admin-card mt-4 divide-y divide-graphite/8">
        {shown.map((english) => (
          <li key={english} className="grid gap-3 p-4 md:grid-cols-2">
            <p lang="en" className="text-sm">
              {english}
            </p>
            <textarea
              lang="so"
              aria-label={`Somali for: ${english.slice(0, 60)}`}
              value={somali(english)}
              placeholder="Add the Somali wording"
              rows={Math.min(6, Math.ceil(english.length / 55))}
              onChange={(e) => {
                setOwn({ ...own, [english]: e.target.value });
                setDirty(true);
              }}
              className="admin-field w-full"
            />
          </li>
        ))}
        {shown.length === 0 && <li className="p-6 text-center text-sm text-graphite/70">Nothing to show.</li>}
      </ul>
    </div>
  );
}
