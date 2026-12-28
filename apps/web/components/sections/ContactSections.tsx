import { T } from "../i18n";
import { Suspense } from "react";
import Link from "next/link";
import { pageText, type ContactSettings, type Page, type PageText } from "@bardahab/shared";
import { getSiteContent, siteText } from "@/lib/content/site";
import { Container } from "../ui/Container";
import { CopyEmail, OfficeTime } from "./ContactExtras";
import { InquiryForm } from "./InquiryForm";
import { Eyebrow, Intro } from "./PageBlocks";
import { SectionRenderer } from "./SectionRenderer";

/* The Contact page layout. Addresses and desks come from the admin settings. */

function Desks({ settings, text, site }: { settings: ContactSettings; text: PageText; site: PageText }) {
  const desks = [
    {
      name: site.text("desk.general"),
      topics: text.text("desks.generalTopics"),
      email: settings.desks.general,
      area: "general",
    },
    {
      name: site.text("desk.trading"),
      topics: text.text("desks.tradingTopics"),
      email: settings.desks.trading,
      area: "offtake",
    },
    {
      name: site.text("desk.projects"),
      topics: text.text("desks.projectsTopics"),
      email: settings.desks.projects,
      area: "partnership",
    },
  ];

  return (
    <section className="on-navy bg-graphite py-12 text-ivory sm:py-16">
      <Container>
        <Eyebrow onNavy>{text.text("desks.eyebrow")}</Eyebrow>
        <h2 className="font-heading mt-3 text-2xl font-semibold text-gold sm:text-3xl">{text.text("desks.title")}</h2>
        <ul className="mt-6 grid gap-5 md:grid-cols-3">
          {desks.map((desk, i) => (
            <li
              key={desk.area}
              className="flex flex-col border border-ivory/20 border-t-4 border-t-gold bg-[#08182f] p-6 transition hover:border-gold motion-safe:hover:-translate-y-1"
            >
              <span aria-hidden="true" className="text-xs font-semibold text-gold">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="font-heading mt-3 text-xl font-semibold">{desk.name}</h3>
              <p className="mt-2 flex-1 text-sm text-ivory/80">{desk.topics}</p>
              <a href={`mailto:${desk.email}`} className="mt-5 break-all font-medium underline hover:text-gold">
                {desk.email}
              </a>
              <div className="mt-2">
                <CopyEmail email={desk.email} />
              </div>
              <Link
                href={`/contact?area=${desk.area}#inquiry`}
                className="mt-5 inline-flex items-center justify-center gap-2 border border-gold px-4 py-2.5 text-sm font-semibold text-gold hover:bg-gold hover:text-graphite"
              >
                {text.text("desks.button")} <span aria-hidden="true">→</span>
                <span className="sr-only">: {desk.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

function Office({ settings, text }: { settings: ContactSettings; text: PageText }) {
  const { companyName, streetAddress, city, phone, hours, mapUrl } = settings;

  return (
    <aside className="space-y-6 lg:sticky lg:top-24">
      <div className="bg-graphite p-6 text-ivory">
        <h2 className="font-heading text-xl font-semibold text-gold">{text.text("office.title")}</h2>
        <p className="mt-4 font-medium">{companyName}</p>
        {/* CON-06: street address and phone stay hidden, never a placeholder, until supplied. */}
        {streetAddress && <p>{streetAddress}</p>}
        <p>{city}</p>
        {phone && (
          <p className="mt-3">
            <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="underline">
              {phone}
            </a>
          </p>
        )}
        <p className="mt-4 border-t border-ivory/20 pt-4">{hours}</p>
        <OfficeTime />
        {mapUrl && (
          <p className="mt-3">
            <a href={mapUrl} target="_blank" rel="noreferrer" className="text-gold underline">
              <T>Open in maps</T>
            </a>
          </p>
        )}
      </div>

      <div className="border border-graphite/15 bg-white p-6">
        <h2 className="font-heading text-lg font-semibold">{text.text("next.title")}</h2>
        <ol className="mt-4 space-y-4">
          {text.list("next.steps").map(({ text: step }, i) => (
            <li key={i} className="flex gap-3 text-sm">
              <span
                aria-hidden="true"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold font-semibold"
              >
                {i + 1}
              </span>
              <span className="pt-1">{step}</span>
            </li>
          ))}
        </ol>
      </div>
    </aside>
  );
}

export async function ContactSections({ page, contactSettings }: { page: Page; contactSettings: ContactSettings }) {
  const t = pageText("contact", page.content);
  const site = siteText(await getSiteContent());
  const has = (type: string) => page.sections.some((s) => s.type === type);
  const rest = page.sections.filter((s, i) => i > 0 && s.type !== "contactPanel" && s.type !== "inquiryForm");

  return (
    <>
      {page.sections[0]?.type === "richText" && (
        <Intro eyebrow={t.text("banner.eyebrow")} title={t.text("banner.title") || page.menuLabel} section={page.sections[0]} />
      )}
      {has("contactPanel") && <Desks settings={contactSettings} text={t} site={site} />}
      <section className="on-navy bg-[#f4f6fa] py-12 text-graphite sm:py-16">
        <Container className="grid items-start gap-8 lg:grid-cols-[22rem_1fr]">
          <Office settings={contactSettings} text={t} />
          {has("inquiryForm") && (
            <Suspense fallback={null}>
              <InquiryForm content={page.content} />
            </Suspense>
          )}
        </Container>
      </section>
      {rest.map((section, i) => (
        <SectionRenderer key={i} section={section} contactSettings={contactSettings} page={page} />
      ))}
    </>
  );
}
