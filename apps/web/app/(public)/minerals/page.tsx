import { pageMetadata } from "@/lib/content/metadata";
import type { Metadata } from "next";
import { PageView } from "@/components/PageView";
import { getCommodities, getPage } from "@/lib/content/api";
import { mineralsPage } from "@/lib/content/pages/index";

const commodityListSection = mineralsPage.sections.find((s) => s.type === "commodityList");
const FALLBACK_COMMODITIES =
  commodityListSection?.type === "commodityList" ? commodityListSection.commodities : [];

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("minerals", mineralsPage);
  return pageMetadata(page);
}

export default async function MineralsPage() {
  const [page, commodities] = await Promise.all([
    getPage("minerals", mineralsPage),
    // The commodity list is its own CMS collection (MIN-03) — always live,
    // not whatever snapshot happens to sit in the page's stored sections.
    getCommodities(FALLBACK_COMMODITIES),
  ]);

  const sections = page.sections.map((section) =>
    section.type === "commodityList" ? { ...section, commodities } : section,
  );

  return <PageView page={{ ...page, sections }} />;
}
