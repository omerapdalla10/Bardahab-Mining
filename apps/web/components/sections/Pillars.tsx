import Link from "next/link";
import type { PageSection, PageText } from "@bardahab/shared";
import { Container } from "../ui/Container";

// Icons go by card position: layers, shield with a tick, globe.
const ICONS = [
  "M12 2 2 7l10 5 10-5-10-5ZM2 12l10 5 10-5M2 17l10 5 10-5",
  "M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.500 8 10 8 10ZM9 12l2 2 4-4",
  "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM3 9h3l2 2v2h4v4l2 1v3M8 3v3l2 1h3V5l3-1M21 11h-5l-2 2 2 3h3",
];

// The colours are fixed, so this band looks the same in dark and light mode.
export function Pillars({ section, text }: { section: Extract<PageSection, { type: "pillars" }>; text: PageText }) {
  return (
    <section className="bg-[#f5f6fa] py-16 text-[#0a2342] sm:py-24">
      <Container>
        <p className="flex items-center gap-3 text-sm font-bold uppercase tracking-widest text-[#85611f]">
          <span aria-hidden="true" className="h-px w-9 bg-[#85611f]" />
          {text.text("pillars.eyebrow")}
        </p>
        <h2 className="font-heading mt-3 text-4xl font-semibold sm:text-5xl">{text.text("pillars.title")}</h2>
        <ul className="mt-10 grid gap-px border border-[#dde1e9] bg-[#dde1e9] md:grid-cols-3">
          {section.pillars.map((pillar, index) => (
            <li
              key={pillar.title}
              className="group relative bg-white p-8 transition-colors hover:bg-[#fbfaf7] sm:p-10"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-7 w-7 fill-none stroke-[#85611f]" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path d={ICONS[index % ICONS.length]} />
              </svg>
              <h3 className="font-heading mt-6 text-2xl font-semibold">
                {pillar.link ? (
                  <Link
                    href={pillar.link.href}
                    // The ::after stretches the link over the whole card.
                    className="after:absolute after:inset-0 group-hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#85611f]"
                  >
                    {pillar.title}
                  </Link>
                ) : (
                  pillar.title
                )}
              </h3>
              <p className="mt-4 leading-relaxed text-[#4a5568]">{pillar.body}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
