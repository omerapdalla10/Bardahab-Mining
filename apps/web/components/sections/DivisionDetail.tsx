import Link from "next/link";
import type { PageSection, PageText, RichTextNode } from "@bardahab/shared";
import { Container } from "../ui/Container";
import { ContactCta, Eyebrow, Intro, Photo } from "./PageBlocks";
import { RelatedProjects } from "./RelatedProjects";

/* The layout of one division's page. */

type Division = Extract<PageSection, { type: "division" }>["divisions"][number];

const details: Record<string, { photo: string; minerals: string[] }> = {
  gold: { photo: "Molten gold pour", minerals: ["precious-metals"] },
  minerals: {
    photo: "Ore stockpile",
    minerals: ["base-energy-transition-metals", "industrial-minerals", "gemstones-specialty-minerals"],
  },
  "mining-development": { photo: "Field exploration", minerals: [] },
};

function DeskButton({ division, text }: { division: Division; text: PageText }) {
  const label = text.text(`${division.slug}.deskButton`);
  if (!label) return null;
  return (
    <Link
      href={`/contact?area=${division.inquiryArea}#inquiry`}
      className="mt-8 inline-flex items-center gap-3 rounded-sm bg-gold px-5 py-3 text-sm font-semibold text-graphite hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory"
    >
      {label} <span aria-hidden="true">→</span>
    </Link>
  );
}

export function DivisionDetail({
  division,
  others,
  commodities,
  goldSupply,
  projects,
  text,
}: {
  text: PageText;
  division: Division;
  others: Division[];
  commodities: { slug: string; category: string }[];
  /** Text for "How to sell gold"; only the gold page has it. */
  goldSupply?: RichTextNode[];
  /** Only the mining development page lists projects. */
  projects?: Extract<PageSection, { type: "projectList" }>["projects"];
}) {
  const detail = details[division.slug];
  // With projects, the design is a short intro on top and the rest of the text under the photo.
  const [lead, ...rest] = projects ? division.body.split(/(?<=\.) /) : [division.body];

  const related = commodities.filter((c) => detail?.minerals.includes(c.slug));

  return (
    <>
      <Intro
        eyebrow={text.text("labels.detailEyebrow")}
        title={division.title}
        section={{ type: "richText", body: [{ type: "paragraph", text: lead }] }}
      />

      <section className="on-navy bg-graphite py-12 text-ivory sm:py-16">
        <Container>
          {/* BUS-04: work that has not started producing must say so. */}
          {division.note && (
            <p className="mb-4 inline-block border border-gold px-2 py-1 text-xs font-medium uppercase tracking-wide">
              {division.note}
            </p>
          )}
          <Photo
            image={text.image(`${division.slug}.photo`)}
            caption={detail?.photo ?? division.title}
            className="md:max-w-2xl"
          />

          {rest.length > 0 && <p className="mt-4 max-w-2xl leading-relaxed text-ivory/85">{rest.join(" ")}</p>}

          {goldSupply ? (
            <div className="mt-10 grid items-start gap-8 md:grid-cols-2">
              <div>
                <Eyebrow onNavy>{text.text("gold.sellEyebrow")}</Eyebrow>
                <h2 className="font-heading mt-3 text-2xl font-semibold text-gold sm:text-3xl">{text.text("gold.sellTitle")}</h2>
                {goldSupply.map((node, i) => (
                  <p key={i} className="mt-4 leading-relaxed text-ivory/85">
                    {node.text}
                  </p>
                ))}
                <ol className="mt-4 list-decimal space-y-2 pl-5 text-ivory/85">
                  {text.list("gold.sellSteps").map((step, i) => (
                    <li key={i}>{step.text}</li>
                  ))}
                </ol>
                <DeskButton division={division} text={text} />
              </div>
              <Photo image={text.image("gold.sellPhoto")} caption="Raw gold in quartz" />
            </div>
          ) : (
            <DeskButton division={division} text={text} />
          )}
        </Container>
      </section>

      {related.length > 0 && (
        <section className="on-navy bg-[#f4f6fa] py-12 text-graphite">
          <Container>
            <h2 className="font-heading text-2xl font-semibold sm:text-3xl">{text.text("labels.related")}</h2>
            <ul className="mt-5 divide-y divide-graphite/15 border-y border-graphite/15">
              {related.map((mineral) => (
                <li key={mineral.slug}>
                  <Link href="/minerals" className="flex justify-between gap-4 py-4 font-medium hover:underline">
                    {mineral.category}
                    <span aria-hidden="true">↗</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      {projects && <RelatedProjects projects={projects} />}

      {others.length > 0 && (
        <section className="on-navy bg-graphite py-12 text-ivory">
          <Container>
            <h2 className="font-heading text-2xl font-semibold text-gold sm:text-3xl">{text.text("labels.others")}</h2>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2">
              {others.map((other) => (
                <li key={other.slug}>
                  <Link
                    href={`/our-business/${other.slug}`}
                    className="flex h-full items-center justify-between gap-4 border border-ivory/40 p-4 font-medium hover:border-gold hover:underline"
                  >
                    {other.title}
                    <span aria-hidden="true" className="text-gold">
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      <ContactCta text={text} />
    </>
  );
}
