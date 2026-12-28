import { pageText, type ContactSettings, type Page, type PageSection, type RichTextNode } from "@bardahab/shared";
import { Container } from "../ui/Container";
import { ContactCta, Intro } from "./PageBlocks";
import { SectionRenderer } from "./SectionRenderer";

/* The Governance layout: a list of topics beside the text. The words come from the CMS. */

type Topic = { title: string; nodes: RichTextNode[]; values?: { title: string; body: string }[] };

const anchor = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Each heading in a text block, and each value list, is one topic. */
function toTopics(sections: PageSection[]): Topic[] {
  const topics: Topic[] = [];
  for (const section of sections) {
    if (section.type === "richText") {
      topics.push({ title: section.heading ?? "Overview", nodes: [] });
      for (const node of section.body) {
        if (node.type === "heading" && node.text) topics.push({ title: node.text, nodes: [] });
        else topics[topics.length - 1].nodes.push(node);
      }
    } else if (section.type === "valueList") {
      topics.push({ title: section.heading ?? "Our values", nodes: [], values: section.values });
    }
  }
  return topics;
}

function TopicText({ node }: { node: RichTextNode }) {
  if (node.type === "list") {
    return (
      <ul className="mt-4 list-disc space-y-2 pl-6">
        {(node.items ?? []).map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    );
  }
  if (node.type === "link" && node.href) {
    return (
      <p className="mt-4">
        <a href={node.href} target="_blank" rel="noreferrer" className="text-gold underline">
          {node.text}
        </a>
      </p>
    );
  }
  return <p className="mt-4">{node.text}</p>;
}

export function GovernanceSections({ page, contactSettings }: { page: Page; contactSettings: ContactSettings }) {
  const t = pageText("governance", page.content);
  const topics = toTopics(page.sections);
  const rest = page.sections.filter((s) => s.type !== "richText" && s.type !== "valueList");

  return (
    <>
      <Intro eyebrow={t.text("banner.eyebrow")} title={t.text("banner.title") || page.seoTitle} />
      <section className="on-navy bg-graphite py-12 text-ivory sm:py-16">
        <Container className="grid items-start gap-10 md:grid-cols-[14rem_1fr]">
          <nav aria-label={t.text("nav.title")} className="border-l border-ivory/30 pl-4 md:sticky md:top-24">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">{t.text("nav.title")}</p>
            <ul className="mt-2 text-sm">
              {topics.map((topic) => (
                <li key={topic.title}>
                  <a href={`#${anchor(topic.title)}`} className="block py-1.5 hover:text-gold hover:underline">
                    {topic.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="max-w-3xl divide-y divide-ivory/20">
            {topics.map((topic) => (
              <section key={topic.title} id={anchor(topic.title)} className="scroll-mt-24 py-8 first:pt-0 last:pb-0">
                <h2 className="font-heading text-2xl font-semibold text-gold">{topic.title}</h2>
                <div className="leading-relaxed text-ivory/85">
                  {topic.nodes.map((node, i) => (
                    <TopicText key={i} node={node} />
                  ))}
                  {topic.values?.map((value) => (
                    <p key={value.title} className="mt-4">
                      <strong className="text-ivory">{value.title}:</strong> {value.body}
                    </p>
                  ))}
                </div>
                {/traceable|raadraac/i.test(topic.title) && (
                  <ol
                    aria-label="Supply chain steps"
                    className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 bg-[#f4f6fa] p-4 text-sm font-semibold text-graphite"
                  >
                    {t.list("chain.steps").map(({ text: step }, i) => (
                      <li key={i} className="flex items-center gap-3">
                        {i > 0 && <span aria-hidden="true">→</span>}
                        {step}
                      </li>
                    ))}
                  </ol>
                )}
              </section>
            ))}
          </div>
        </Container>
      </section>
      {rest.map((section, i) => (
        <SectionRenderer key={i} section={section} contactSettings={contactSettings} page={page} />
      ))}
      <ContactCta text={t} />
    </>
  );
}
