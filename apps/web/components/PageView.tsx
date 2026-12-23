import type { Page } from "@bardahab/shared";
import { getContactSettings } from "@/lib/content/api";
import { contactSettings as contactSettingsFallback } from "@/lib/content/contact-settings";
import { Footer } from "./layout/Footer";
import { Header } from "./layout/Header";
import { SectionRenderer } from "./sections/SectionRenderer";

export async function PageView({ page }: { page: Page }) {
  const startsWithHero = page.sections[0]?.type === "hero";
  const contactSettings = await getContactSettings(contactSettingsFallback);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-gold focus:px-4 focus:py-2 focus:text-graphite"
      >
        Skip to content
      </a>
      <Header currentSlug={page.slug} />
      <main id="main">
        {!startsWithHero && <h1 className="sr-only">{page.menuLabel}</h1>}
        {page.sections.map((section, index) => (
          <SectionRenderer key={index} section={section} contactSettings={contactSettings} />
        ))}
      </main>
      <Footer contactSettings={contactSettings} />
    </>
  );
}
