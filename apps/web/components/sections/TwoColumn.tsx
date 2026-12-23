import type { PageSection } from "@bardahab/shared";
import { Container } from "../ui/Container";

export function TwoColumn({ section }: { section: Extract<PageSection, { type: "twoColumn" }> }) {
  return (
    <section className="bg-graphite py-12">
      <Container>
        <div className="grid gap-8 sm:grid-cols-2">
          {[section.left, section.right].map((col) => (
            <div key={col.heading}>
              <h3 className="font-heading text-xl font-semibold text-gold">{col.heading}</h3>
              <p className="mt-3 text-ivory">{col.body}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
