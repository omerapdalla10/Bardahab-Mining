import Link from "next/link";
import { pageText, type ContactSettings, type Page, type PageSection, type PageText } from "@bardahab/shared";
import { Container } from "../ui/Container";
import { inquiryHref } from "./inquiry-href";
import { MineralDirectory, type Mineral } from "./MineralDirectory";
import { ContactCta, Intro } from "./PageBlocks";
import { SectionRenderer } from "./SectionRenderer";

/* The Mineral Portfolio layout. Categories and their text come from the CMS. */

function Commodities({ section, text }: { section: Extract<PageSection, { type: "commodityList" }>; text: PageText }) {
  const rows = text.list("directory.rows");
  const commodities = section.commodities.filter((c) => c.visible).sort((a, b) => a.order - b.order);
  // A category with no rows of its own shows as one row with its description.
  const minerals: Mineral[] = commodities.flatMap((c) => {
    const own = rows.filter((row) => row.category === c.slug);
    return (own.length > 0 ? own : [{ name: c.category, form: c.specifications }]).map((row) => ({
      name: row.name,
      form: row.form,
      category: c.category,
    }));
  });

  return (
    <>
      <section className="on-navy bg-graphite py-12 text-ivory sm:py-16">
        <Container>
          <h2 className="font-heading text-2xl font-semibold text-gold sm:text-3xl">{text.text("directory.title")}</h2>
          <MineralDirectory minerals={minerals} categories={commodities.map((c) => c.category)} />
        </Container>
      </section>

      <section className="on-navy bg-[#f4f6fa] py-12 text-graphite">
        <Container>
          <h2 className="font-heading text-2xl font-semibold sm:text-3xl">{text.text("categories.title")}</h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2">
            {commodities.map((c) => (
              <li key={c.slug} className="border border-graphite/15 bg-white p-4">
                <h3 className="font-semibold">
                  <Link href={inquiryHref(c.category)} className="flex justify-between gap-4 hover:underline">
                    {c.category}
                    <span aria-hidden="true">↗</span>
                  </Link>
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-graphite/80">{c.specifications}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </>
  );
}

export function MineralSections({ page, contactSettings }: { page: Page; contactSettings: ContactSettings }) {
  const t = pageText("minerals", page.content);
  return (
    <>
      {page.sections.map((section, i) => {
        if (i === 0 && section.type === "richText") {
          return <Intro key={i} eyebrow={t.text("banner.eyebrow")} title={t.text("banner.title") || page.menuLabel} section={section} />;
        }
        if (section.type === "commodityList") return <Commodities key={i} section={section} text={t} />;
        return <SectionRenderer key={i} section={section} contactSettings={contactSettings} page={page} />;
      })}
      <ContactCta text={t} />
    </>
  );
}
