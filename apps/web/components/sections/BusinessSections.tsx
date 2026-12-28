import Link from "next/link";
import { pageText, type ContactSettings, type Page, type PageSection, type PageText } from "@bardahab/shared";
import { Container } from "../ui/Container";
import { ContactCta, Eyebrow, Intro, Photo } from "./PageBlocks";
import { SectionRenderer } from "./SectionRenderer";

/* The Our Business page layout. The words come from the CMS; only the look is here. */

const photoCaptions: Record<string, string> = {
  gold: "Molten gold pour",
  minerals: "Ore stockpile",
  "mining-development": "Field exploration",
};

function Divisions({ section, text }: { section: Extract<PageSection, { type: "division" }>; text: PageText }) {
  return (
    <section className="on-navy bg-graphite py-12 text-ivory sm:py-16">
      <Container className="divide-y divide-ivory/20">
        {section.divisions.map((division, i) => (
          <div
            key={division.slug}
            id={division.slug}
            className="grid scroll-mt-24 items-center gap-8 py-10 first:pt-0 last:pb-0 md:grid-cols-2"
          >
            {/* The photo swaps sides on every second row (wide screens only). */}
            <Photo
              image={text.image(`${division.slug}.photo`)}
              caption={photoCaptions[division.slug] ?? division.title}
              className={i % 2 === 1 ? "md:order-last" : ""}
            />
            <div>
              <Eyebrow onNavy>{`${text.text("labels.division")} ${String(i + 1).padStart(2, "0")}`}</Eyebrow>
              <h2 className="font-heading mt-3 text-2xl font-semibold text-gold sm:text-3xl">{division.title}</h2>
              {/* BUS-04: work that has not started producing must say so. */}
              {division.note && (
                <p className="mt-3 inline-block border border-gold px-2 py-1 text-xs font-medium uppercase tracking-wide text-ivory">
                  {division.note}
                </p>
              )}
              <p className="mt-4 leading-relaxed text-ivory/85">{division.body}</p>
              <Link
                href={`/our-business/${division.slug}`}
                className="mt-6 inline-flex items-center gap-3 rounded-sm bg-gold px-5 py-3 text-sm font-semibold text-graphite hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory"
              >
                {text.text("labels.explore")} <span aria-hidden="true">→</span>
                <span className="sr-only">: {division.title}</span>
              </Link>
            </div>
          </div>
        ))}
      </Container>
    </section>
  );
}

export function BusinessSections({ page, contactSettings }: { page: Page; contactSettings: ContactSettings }) {
  const t = pageText("our-business", page.content);
  return (
    <>
      {page.sections.map((section, i) => {
        if (i === 0 && section.type === "richText") {
          return (
            <Intro
              key={i}
              eyebrow={t.text("banner.eyebrow")}
              title={t.text("banner.title") || page.menuLabel}
              section={section}
            />
          );
        }
        if (section.type === "division") return <Divisions key={i} section={section} text={t} />;
        return <SectionRenderer key={i} section={section} contactSettings={contactSettings} page={page} />;
      })}
      <ContactCta text={t} />
    </>
  );
}
