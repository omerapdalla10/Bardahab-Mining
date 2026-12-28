import type { PageSection } from "@bardahab/shared";
import { Container } from "../ui/Container";

export function TwoColumn({ section }: { section: Extract<PageSection, { type: "twoColumn" }> }) {
  return (
    <section className="bg-graphite py-12">
      <Container>
        <div className="grid gap-6 sm:grid-cols-2">
          {[section.left, section.right].map((col) => (
            <div key={col.heading} className="border border-gold/30 border-t-4 border-t-gold p-7 sm:p-9">
              <h2 className="font-heading text-2xl font-semibold text-gold">{col.heading}</h2>
              <p className="mt-4 leading-relaxed text-ivory">{col.body}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
