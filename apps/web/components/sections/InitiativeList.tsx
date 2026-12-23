import type { PageSection } from "@bardahab/shared";
import { Container } from "../ui/Container";

export function InitiativeList({
  section,
}: {
  section: Extract<PageSection, { type: "initiativeList" }>;
}) {
  return (
    <section className="bg-graphite py-12">
      <Container>
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-heading text-2xl font-semibold text-gold sm:text-3xl">
            {section.heading}
          </h2>
          {/* OPS-02: part of the section markup, not removable by an editor. */}
          <span className="rounded-sm border border-gold px-2 py-0.5 text-xs font-medium uppercase tracking-wide text-gold">
            {section.label}
          </span>
        </div>
        <ul className="mt-6 grid gap-6 sm:grid-cols-3">
          {section.initiatives.map((initiative) => (
            <li key={initiative.title} className="border-l-2 border-gold pl-4">
              <h3 className="font-heading text-lg font-semibold text-gold">{initiative.title}</h3>
              <p className="mt-2 text-ivory">{initiative.body}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
