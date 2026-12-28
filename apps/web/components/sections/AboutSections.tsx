import { pageText, type ContactSettings, type Page, type PageSection, type PageText } from "@bardahab/shared";
import { Container } from "../ui/Container";
import { ContactCta, Eyebrow, Intro, Photo } from "./PageBlocks";
import { SectionRenderer } from "./SectionRenderer";

type Of<T extends PageSection["type"]> = Extract<PageSection, { type: T }>;

/* The About page layout. The words come from the CMS; only the look is here. */

function MissionVision({ section, text }: { section: Of<"twoColumn">; text: PageText }) {
  return (
    <section className="on-navy bg-graphite py-12 text-ivory sm:py-16">
      <Container>
        <div className="grid items-center gap-10 md:grid-cols-2">
          <Photo image={text.image("mission.photo")} caption="Horn of Africa landscape" />
          <div className="space-y-8">
            {[section.left, section.right].map((col) => (
              <div key={col.heading} className="border-l-2 border-gold pl-5">
                <h2 className="font-heading text-2xl font-semibold text-gold">{col.heading}</h2>
                <p className="mt-3 leading-relaxed text-ivory/85">{col.body}</p>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}

function Values({ section, text }: { section: Of<"valueList">; text: PageText }) {
  return (
    <section className="on-navy bg-[#f4f6fa] py-12 text-graphite sm:py-16">
      <Container>
        <Eyebrow>{text.text("values.eyebrow")}</Eyebrow>
        {section.heading && <h2 className="font-heading mt-3 text-3xl font-semibold">{section.heading}</h2>}
        <ol className="mt-6 grid border border-graphite/15 bg-white p-2 sm:grid-cols-2 lg:grid-cols-3">
          {section.values.map((value, i) => (
            <li key={value.title} className="p-5">
              <span aria-hidden="true" className="text-xs font-semibold text-[#85591a]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="font-heading mt-3 text-lg font-semibold">{value.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-graphite/80">{value.body}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}

export function AboutSections({ page, contactSettings }: { page: Page; contactSettings: ContactSettings }) {
  const t = pageText("about", page.content);
  return (
    <>
      {page.sections.map((section, i) => {
        // The first text block is the page's intro and carries the h1.
        if (i === 0 && section.type === "richText") return <Intro key={i} eyebrow={t.text("banner.eyebrow")} title={section.heading} section={section} />;
        if (section.type === "twoColumn") return <MissionVision key={i} section={section} text={t} />;
        if (section.type === "valueList") return <Values key={i} section={section} text={t} />;
        return <SectionRenderer key={i} section={section} contactSettings={contactSettings} page={page} />;
      })}
      <ContactCta text={t} />
    </>
  );
}
