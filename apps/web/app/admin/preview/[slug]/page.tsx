import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import type { Page, PageSection } from "@bardahab/shared";
import { PageView } from "@/components/PageView";

const API_URL = process.env.API_URL ?? "http://localhost:4000/api";

interface CommodityDoc {
  slug: string;
  order: number;
  visible: boolean;
  draft: { category: string; specifications: string };
}

/** CMS-02: the saved draft as a visitor would see it. The API checks the session and role. */
export default async function PreviewPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cookie = (await cookies()).toString();

  async function adminGet<T>(path: string): Promise<T> {
    const res = await fetch(`${API_URL}/admin${path}`, { headers: { cookie }, cache: "no-store" });
    if (res.status === 401 || res.status === 403) redirect("/admin/login");
    if (!res.ok) notFound();
    return (await res.json()) as T;
  }

  const { page } = await adminGet<{
    page: { menuLabel: string; draft: { seoTitle: string; seoDescription: string; sections: PageSection[] } };
  }>(`/pages/${encodeURIComponent(slug)}`);

  let sections = page.draft.sections;
  if (sections.some((s) => s.type === "commodityList")) {
    const { commodities } = await adminGet<{ commodities: CommodityDoc[] }>("/commodities");
    const drafts = commodities.map((c) => ({ slug: c.slug, order: c.order, visible: c.visible, ...c.draft }));
    sections = sections.map((s) => (s.type === "commodityList" ? { ...s, commodities: drafts } : s));
  }

  const preview: Page = { ...page.draft, sections, slug: slug === "home" ? "" : slug, menuLabel: page.menuLabel };

  return (
    <>
      <p role="status" className="bg-ivory px-4 py-2 text-center text-sm font-medium text-graphite">
        Draft preview. Visitors cannot see this. The inquiry form here sends real inquiries.
      </p>
      <PageView page={preview} />
    </>
  );
}
