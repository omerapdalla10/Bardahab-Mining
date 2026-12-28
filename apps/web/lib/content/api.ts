import type { Page } from "@bardahab/shared";
import type { ContactSettings, PageSection } from "@bardahab/shared";

type Project = Extract<PageSection, { type: "projectList" }>["projects"][number];

const API_URL = process.env.API_URL ?? "http://localhost:4000/api";
// CMS-02: published changes appear within 5 minutes — Next.js serves the
// cached copy immediately and refreshes it in the background when stale.
const REVALIDATE_SECONDS = 300;

/**
 * Falls back to `fallback` (the Stage 2 static copy) if the API is
 * unreachable, so a page never goes blank during an API outage (design doc
 * §3: "cached pages survive an API failure").
 */
async function fetchJson<T>(path: string, tag: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${API_URL}${path}`, {
      next: { tags: [tag], revalidate: REVALIDATE_SECONDS },
    });
    if (!res.ok) return fallback;
    return (await res.json()) as T;
  } catch {
    return fallback;
  }
}

export async function getPage(slug: string, fallback: Page): Promise<Page> {
  const key = slug || "home";
  return fetchJson<Page>(`/pages/${key}`, `page:${key}`, fallback);
}

export async function getCommodities(
  fallback: { slug: string; category: string; specifications: string; order: number; visible: boolean }[],
) {
  const result = await fetchJson<{ commodities: { slug: string; category: string; specifications: string; order: number }[] } | null>(
    "/commodities",
    "commodities",
    null,
  );
  if (!result) return fallback;
  return result.commodities.map((c) => ({ ...c, visible: true }));
}

export async function getProjects(): Promise<Project[]> {
  const result = await fetchJson<{ projects: Project[] } | null>("/projects", "projects", null);
  return result?.projects ?? [];
}

export async function getContactSettings(fallback: ContactSettings): Promise<ContactSettings> {
  const result = await fetchJson<Partial<ContactSettings> | null>("/settings/contact", "contact", null);
  if (!result) return fallback;
  return { ...fallback, ...result };
}
