import Link from "next/link";
import type { PageSection } from "@bardahab/shared";
import { Container } from "../ui/Container";

export function Pillars({ section }: { section: Extract<PageSection, { type: "pillars" }> }) {
  return (
    <section className="bg-graphite pb-16 sm:pb-24">
      <Container>
        <ul className="grid gap-8 sm:grid-cols-3">
          {section.pillars.map((pillar) => {
            const content = (
              <>
                <h3 className="font-heading text-xl font-semibold text-gold">{pillar.title}</h3>
                <p className="mt-3 text-ivory">{pillar.body}</p>
              </>
            );
            return (
              <li
                key={pillar.title}
                className="rounded-sm border border-gold/20 p-6"
              >
                {pillar.link ? (
                  <Link
                    href={pillar.link.href}
                    className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                  >
                    {content}
                  </Link>
                ) : (
                  content
                )}
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
