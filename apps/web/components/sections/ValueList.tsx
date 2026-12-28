import type { PageSection } from "@bardahab/shared";
import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";

export function ValueList({ section }: { section: Extract<PageSection, { type: "valueList" }> }) {
  return (
    <section className="bg-ivory py-16">
      <Container>
        {section.heading && <SectionHeading tone="onIvory">{section.heading}</SectionHeading>}
        <ul className={`grid gap-6 sm:grid-cols-2 lg:grid-cols-3 ${section.heading ? "mt-8" : ""}`}>
          {section.values.map((value) => (
            <li key={value.title} className="border-t-4 border-gold bg-graphite/5 p-6">
              <h3 className="font-heading text-lg font-semibold text-graphite">{value.title}</h3>
              <p className="mt-2 text-graphite">{value.body}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
