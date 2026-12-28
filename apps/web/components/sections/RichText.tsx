import type { PageSection, RichTextNode } from "@bardahab/shared";
import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";

function Node({ node }: { node: RichTextNode }) {
  if (node.type === "heading") {
    const Tag = `h${node.level ?? 3}` as "h2" | "h3" | "h4";
    return <Tag className="font-heading mt-8 text-xl font-semibold text-gold first:mt-0">{node.text}</Tag>;
  }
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
  return <p className="mt-4 first:mt-0">{node.text}</p>;
}

export function RichText({ section }: { section: Extract<PageSection, { type: "richText" }> }) {
  return (
    <section className="bg-graphite py-14">
      <Container className="text-lg leading-relaxed text-ivory">
        <div className="max-w-3xl">
        {section.heading && <SectionHeading>{section.heading}</SectionHeading>}
        <div className={section.heading ? "mt-4" : ""}>
          {section.body.map((node, i) => (
            <Node key={i} node={node} />
          ))}
        </div>
        </div>
      </Container>
    </section>
  );
}
