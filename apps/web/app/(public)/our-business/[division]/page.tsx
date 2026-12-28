import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageText, type Page } from "@bardahab/shared";
import { PageView } from "@/components/PageView";
import { DivisionDetail } from "@/components/sections/DivisionDetail";
import { getCommodities, getPage, getProjects } from "@/lib/content/api";
import { pageMetadata } from "@/lib/content/metadata";
import { mineralsPage, operationsPage, ourBusinessPage } from "@/lib/content/pages/index";

type Props = { params: Promise<{ division: string }> };

/** One division of the Our Business page, on its own address. Editors change it on that page. */
async function divisionPage(slug: string) {
  const page = await getPage("our-business", ourBusinessPage);
  const divisions = page.sections.flatMap((section) => (section.type === "division" ? section.divisions : []));
  const division = divisions.find((d) => d.slug === slug);
  if (!division) notFound();

  const meta: Page = {
    ...page,
    menuLabel: division.title,
    seoTitle: division.title,
    seoDescription: division.body.split(". ")[0].replace(/\.?$/, "."),
  };
  return { meta, division, others: divisions.filter((d) => d.slug !== slug) };
}

/** The gold supply text is the first text block of the Operations page, so it is edited there. */
async function goldSupplyText() {
  const page = await getPage("operations", operationsPage);
  return page.sections.find((section) => section.type === "richText")?.body;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return pageMetadata((await divisionPage((await params).division)).meta);
}

export default async function DivisionPage({ params }: Props) {
  const { meta, division, others } = await divisionPage((await params).division);
  const fallback = mineralsPage.sections.flatMap((s) => (s.type === "commodityList" ? s.commodities : []));

  return (
    <PageView page={meta}>
      <DivisionDetail
        text={pageText("our-business", meta.content)}
        division={division}
        others={others}
        commodities={await getCommodities(fallback)}
        goldSupply={division.slug === "gold" ? await goldSupplyText() : undefined}
        projects={division.slug === "mining-development" ? await getProjects() : undefined}
      />
    </PageView>
  );
}
