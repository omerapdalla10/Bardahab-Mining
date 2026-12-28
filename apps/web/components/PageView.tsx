import { LangProvider, T } from "./i18n";
import { LanguageSwitch } from "./layout/LanguageSwitch";
import { Fragment, type ComponentProps, type ReactNode } from "react";
import { pageText, type Page } from "@bardahab/shared";
import { getContactSettings, getDictionary, getLang } from "@/lib/content/api";
import { contactSettings as contactSettingsFallback } from "@/lib/content/contact-settings";
import { getSiteContent, siteText } from "@/lib/content/site";
import { Footer } from "./layout/Footer";
import { Header } from "./layout/Header";
import { PageHeader } from "./ui/PageHeader";
import { HomeSections } from "./sections/HomeSections";
import { AboutSections } from "./sections/AboutSections";
import { BusinessSections } from "./sections/BusinessSections";
import { MineralSections } from "./sections/MineralSections";
import { GovernanceSections } from "./sections/GovernanceSections";
import { OperationsSections } from "./sections/OperationsSections";
import { ContactSections } from "./sections/ContactSections";
import { MarketSnapshot } from "./sections/MarketSnapshot";
import { SectionRenderer } from "./sections/SectionRenderer";

// Pages with their own design. A page whose first section is not a text block
// (such as a single division's preview) keeps the plain layout.
type Layout = (props: ComponentProps<typeof AboutSections>) => ReactNode | Promise<ReactNode>;

const layouts: Record<string, Layout | undefined> = {
  about: AboutSections,
  "our-business": BusinessSections,
  minerals: MineralSections,
  operations: OperationsSections,
  governance: GovernanceSections,
  contact: ContactSections,
};

export async function PageView({
  page,
  children,
  siteContent,
}: {
  page: Page;
  children?: ReactNode;
  /** Only the admin preview passes this, to show an unpublished header and footer. */
  siteContent?: Page["content"];
}) {
  // A route with its own layout passes it as children; header and footer stay.
  const Layout = layouts[page.slug];
  const startsWithHero = page.sections[0]?.type === "hero";
  const contactSettings = await getContactSettings(contactSettingsFallback);
  const site = siteText(siteContent ?? (await getSiteContent()));
  const t = pageText(page.slug || "home", page.content);
  const lang = await getLang();
  const dictionary = (await getDictionary()) ?? {};

  return (
    <LangProvider lang={lang} dictionary={dictionary}>
    <div className="site" lang={lang}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-gold focus:px-4 focus:py-2 focus:text-graphite"
      >
        <T>Skip to content</T>
      </a>
      <nav aria-label="Language" className="border-b border-gold/15 px-4 py-2 sm:px-6 lg:px-8">
        <LanguageSwitch />
      </nav>
      <Header currentSlug={page.slug} site={site} />
      <main id="main">
        {children ??
          (Layout && page.sections[0]?.type === "richText" ? (
            <Layout page={page} contactSettings={contactSettings} />
          ) : (
            <>
              {!startsWithHero && <PageHeader title={t.text("banner.title") || page.menuLabel} />}
              {page.sections.map((section, index) => (
                <Fragment key={index}>
                  <SectionRenderer section={section} contactSettings={contactSettings} page={page} />
                  {/* Home page only: the price strip sits right under the hero. */}
                  {page.slug === "" && section.type === "hero" && <MarketSnapshot text={t} />}
                </Fragment>
              ))}
              {page.slug === "" && <HomeSections text={t} />}
            </>
          ))}
      </main>
      <Footer contactSettings={contactSettings} site={site} />
    </div>
    </LangProvider>
  );
}
