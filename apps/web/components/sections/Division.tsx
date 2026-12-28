import { T } from "../i18n";
import type { PageSection } from "@bardahab/shared";
import { Button } from "../ui/Button";
import { Container } from "../ui/Container";

const areaLabelByInquiryArea = {
  "gold-supply": "Gold Supply",
  offtake: "Bullion / Mineral Offtake",
  partnership: "Exploration & Investment Partnership",
} as const;

export function Division({ section }: { section: Extract<PageSection, { type: "division" }> }) {
  // A division's own page already shows its title in the page header.
  const single = section.divisions.length === 1;

  return (
    <section className="bg-ivory py-16">
      <Container>
        <div className="space-y-6">
          {section.divisions.map((division, index) => (
            <div
              key={division.slug}
              id={division.slug}
              className={`scroll-mt-24 grid gap-4 border-l-4 border-gold bg-graphite/5 p-6 text-graphite sm:p-10 ${single ? "" : "md:grid-cols-[5rem_1fr]"}`}
            >
              {!single && (
                <span aria-hidden="true" className="font-heading text-4xl">
                  {String(index + 1).padStart(2, "0")}
                </span>
              )}
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  {!single && <h2 className="font-heading text-2xl font-semibold sm:text-3xl">{division.title}</h2>}
                  {division.note && (
                    <span className="rounded-sm bg-graphite px-2 py-1 text-xs font-medium uppercase tracking-wide text-gold">
                      {division.note}
                    </span>
                  )}
                </div>
                <p className="mt-4 max-w-3xl leading-relaxed">{division.body}</p>
                <div className="mt-6">
                  <Button href={`/contact?area=${division.inquiryArea}#inquiry`} variant="outlineDark">
                    <T>Inquire about</T> <T>{areaLabelByInquiryArea[division.inquiryArea]}</T>
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
