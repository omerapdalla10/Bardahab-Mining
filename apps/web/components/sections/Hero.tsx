import type { PageSection } from "@bardahab/shared";
import { Button } from "../ui/Button";
import { Container } from "../ui/Container";

export function Hero({ section }: { section: Extract<PageSection, { type: "hero" }> }) {
  return (
    <section className="bg-graphite py-16 sm:py-24">
      <Container className="max-w-3xl text-center">
        <h1 className="font-heading text-3xl font-semibold text-gold sm:text-5xl">
          {section.headline}
        </h1>
        <p className="mt-6 text-lg text-ivory">{section.intro}</p>
        <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Button href={section.primaryCta.href} variant="primary">
            {section.primaryCta.label}
          </Button>
          <Button href={section.secondaryCta.href} variant="secondary">
            {section.secondaryCta.label}
          </Button>
        </div>
      </Container>
    </section>
  );
}
