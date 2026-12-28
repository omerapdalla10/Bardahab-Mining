import type { ImageValue, PageSection } from "@bardahab/shared";
import { Button } from "../ui/Button";
import { Container } from "../ui/Container";
import { Rings } from "../ui/Rings";

export function Hero({
  section,
  image,
}: {
  section: Extract<PageSection, { type: "hero" }>;
  image?: ImageValue;
}) {
  return (
    <section className="gold-glow relative overflow-hidden">
      {image && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image.url} alt={image.alt} className="absolute inset-0 h-full w-full object-cover" />
          {/* Keeps the headline readable over any photo. */}
          <span aria-hidden="true" className="absolute inset-0 bg-graphite/80" />
        </>
      )}
      <Rings className="absolute -right-24 top-1/2 hidden h-[34rem] w-[34rem] -translate-y-1/2 lg:block" />
      <Container>
        <div className="relative max-w-3xl py-20 sm:py-28 lg:py-32">
          <span aria-hidden="true" className="mb-8 block h-1 w-20 bg-gold" />
          <h1 className="font-heading text-4xl font-semibold leading-tight text-gold sm:text-5xl lg:text-6xl">
            {section.headline}
          </h1>
          <p className="mt-7 max-w-2xl text-lg leading-relaxed text-ivory sm:text-xl">{section.intro}</p>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            {section.primaryCta.label && (
              <Button href={section.primaryCta.href} variant="primary">
                {section.primaryCta.label}
              </Button>
            )}
            {section.secondaryCta.label && (
              <Button href={section.secondaryCta.href} variant="secondary">
                {section.secondaryCta.label}
              </Button>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
