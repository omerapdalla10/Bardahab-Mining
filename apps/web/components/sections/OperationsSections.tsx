import { pageText, type ContactSettings, type Page, type PageSection, type PageText } from "@bardahab/shared";
import { Container } from "../ui/Container";
import { ContactCta, Eyebrow, Intro, Photo } from "./PageBlocks";
import { ProjectFilter } from "./ProjectFilter";
import { SectionRenderer } from "./SectionRenderer";

/* The Operations & Projects layout. The words come from the CMS; only the look is here. */

type Of<T extends PageSection["type"]> = Extract<PageSection, { type: T }>;

const photoCaptions = ["Mineral assay laboratory", "Container logistics"];

function Activities({ sections, text }: { sections: Of<"richText">[]; text: PageText }) {
  return (
    <section className="on-navy bg-graphite py-12 text-ivory sm:py-16">
      <Container className="divide-y divide-ivory/20">
        {sections.map((section, i) => (
          <div key={i} className="grid items-center gap-8 py-10 first:pt-0 last:pb-0 md:grid-cols-2">
            {/* The photo swaps sides on every second row (wide screens only). */}
            <Photo
              image={text.image(`photo.${i + 1}`)}
              caption={photoCaptions[i] ?? section.heading ?? "Operations"}
              className={i % 2 === 1 ? "md:order-last" : ""}
            />
            <div>
              <h2 className="font-heading text-2xl font-semibold text-gold sm:text-3xl">{section.heading}</h2>
              {section.body.map((node, n) => (
                <p key={n} className="mt-4 leading-relaxed text-ivory/85">
                  {node.text}
                </p>
              ))}
            </div>
          </div>
        ))}
      </Container>
    </section>
  );
}

function Pipeline({
  pipeline,
  projects,
  text,
}: {
  text: PageText;
  pipeline?: Of<"initiativeList">;
  projects: Of<"projectList">["projects"];
}) {
  return (
    <section className="on-navy bg-[#f4f6fa] py-12 text-graphite sm:py-16">
      <Container>
        <Eyebrow>{text.text("pipeline.eyebrow")}</Eyebrow>
        {pipeline && (
          <>
            {/* OPS-02: the "in development" label is part of the heading. */}
            <h2 className="font-heading mt-3 text-2xl font-semibold sm:text-3xl">
              {pipeline.heading} ({pipeline.label})
            </h2>
            <p className="mt-4 max-w-2xl leading-relaxed">{text.text("pipeline.intro")}</p>
            <ul className="mt-4 max-w-2xl space-y-3 leading-relaxed">
              {pipeline.initiatives.map((initiative) => (
                <li key={initiative.title}>
                  <strong>{initiative.title}:</strong> {initiative.body}
                </li>
              ))}
            </ul>
          </>
        )}
        <h2 className="font-heading mt-10 text-xl font-semibold">{text.text("pipeline.listTitle")}</h2>
        <ProjectFilter projects={projects} />
      </Container>
    </section>
  );
}

export function OperationsSections({ page, contactSettings }: { page: Page; contactSettings: ContactSettings }) {
  const t = pageText("operations", page.content);
  const activities = page.sections.filter((s) => s.type === "richText");
  const pipeline = page.sections.find((s) => s.type === "initiativeList");
  const projects = page.sections.flatMap((s) => (s.type === "projectList" ? s.projects : []));
  const rest = page.sections.filter((s) => !["richText", "initiativeList", "projectList"].includes(s.type));

  return (
    <>
      <Intro eyebrow={t.text("banner.eyebrow")} title={t.text("banner.title") || page.menuLabel} />
      <Activities sections={activities} text={t} />
      <Pipeline pipeline={pipeline} projects={projects} text={t} />
      {rest.map((section, i) => (
        <SectionRenderer key={i} section={section} contactSettings={contactSettings} page={page} />
      ))}
      <ContactCta text={t} />
    </>
  );
}
