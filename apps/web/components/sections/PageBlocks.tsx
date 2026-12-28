import type { ReactNode } from "react";
import { T } from "../i18n";
import Link from "next/link";
import type { ImageValue, PageSection, PageText } from "@bardahab/shared";
import { Container } from "../ui/Container";

/*
 * Parts shared by the About and Our Business layouts. Their bands have the same
 * colours in light and dark mode, so each one is marked "on-navy" to keep the
 * brand colour values in both.
 */

// #85591a is the darker gold: the brand gold is too faint on light bands (BRD-04).
export function Eyebrow({ children, onNavy = false }: { children: ReactNode; onNavy?: boolean }) {
  return (
    <p
      className={`flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] ${onNavy ? "text-gold" : "text-[#85591a]"}`}
    >
      <span aria-hidden="true" className="h-px w-6 bg-current" />
      {children}
    </p>
  );
}

export function Intro({
  eyebrow,
  title,
  section,
}: {
  eyebrow: string;
  title?: string;
  section?: Extract<PageSection, { type: "richText" }>;
}) {
  return (
    <section className="on-navy bg-ivory py-12 text-graphite sm:py-16">
      <Container>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="font-heading mt-3 text-4xl font-semibold sm:text-6xl">{title}</h1>
        {section && (
          <div className="mt-5 max-w-2xl space-y-4 leading-relaxed text-graphite/80">
            {section.body.map((node, i) =>
              node.type === "list" ? (
                <ul key={i} className="list-disc pl-6">
                  {(node.items ?? []).map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p key={i}>
                  {node.type === "link" && node.href ? (
                    <a href={node.href} target="_blank" rel="noreferrer" className="underline">
                      {node.text}
                    </a>
                  ) : (
                    node.text
                  )}
                </p>
              ),
            )}
          </div>
        )}
      </Container>
    </section>
  );
}

/** The chosen photo, or a labelled placeholder until one is uploaded. */
export function Photo({ image, caption, className = "" }: { image?: ImageValue; caption: string; className?: string }) {
  if (image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={image.url} alt={image.alt} className={`aspect-[4/3] w-full object-cover ${className}`} />
    );
  }
  return (
    <figure
      className={`relative aspect-[4/3] border border-ivory/10 bg-gradient-to-br from-[#08182f] to-[#1d3557] ${className}`}
    >
      <figcaption className="absolute bottom-3 left-3 bg-[#08182f] px-2 py-1 text-xs text-ivory">
        <T>{caption}</T> - <T>Illustration placeholder</T>
      </figcaption>
    </figure>
  );
}

export function ContactCta({ text }: { text: PageText }) {
  const button = text.text("cta.button");
  return (
    <section className="on-navy border-t border-graphite/10 bg-ivory py-12 text-graphite">
      <Container className="flex flex-col items-start gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Eyebrow>{text.text("cta.eyebrow")}</Eyebrow>
          <h2 className="font-heading mt-3 text-3xl font-semibold">{text.text("cta.heading")}</h2>
        </div>
        {button && (
          <Link
            href={text.text("cta.href") || "/contact"}
            className="inline-flex items-center gap-3 rounded-sm bg-gold px-5 py-3 text-sm font-medium hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-graphite"
          >
            {button} <span aria-hidden="true">→</span>
          </Link>
        )}
      </Container>
    </section>
  );
}

