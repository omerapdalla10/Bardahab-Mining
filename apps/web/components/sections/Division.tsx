import type { PageSection } from "@bardahab/shared";
import { Button } from "../ui/Button";
import { Container } from "../ui/Container";

const areaLabelByInquiryArea = {
  "gold-supply": "Gold Supply",
  offtake: "Bullion / Mineral Offtake",
  partnership: "Exploration & Investment Partnership",
} as const;

export function Division({ section }: { section: Extract<PageSection, { type: "division" }> }) {
  return (
    <section className="bg-graphite py-12">
      <Container>
        <div className="space-y-12">
          {section.divisions.map((division, index) => (
            <div key={division.slug} id={division.slug} className="scroll-mt-24 border-t border-gold/20 pt-8 first:border-t-0 first:pt-0">
              <div className="flex items-baseline gap-3">
                <span className="font-heading text-gold">{String(index + 1).padStart(2, "0")}</span>
                <h3 className="font-heading text-2xl font-semibold text-gold">{division.title}</h3>
                {division.note && (
                  <span className="rounded-sm border border-gold px-2 py-0.5 text-xs font-medium uppercase tracking-wide text-gold">
                    {division.note}
                  </span>
                )}
              </div>
              <p className="mt-4 max-w-3xl text-ivory">{division.body}</p>
              <div className="mt-5">
                <Button href={`/contact?area=${division.inquiryArea}#inquiry`} variant="secondary">
                  Inquire about {areaLabelByInquiryArea[division.inquiryArea]}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
