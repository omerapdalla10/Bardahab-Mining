import { LangProvider } from "@/components/i18n";
import { LanguageSwitch } from "@/components/layout/LanguageSwitch";
import { getDictionary, getLang } from "@/lib/content/api";
import Link from "next/link";
import { getSiteContent, siteText } from "@/lib/content/site";
import { getContactSettings } from "@/lib/content/api";
import { contactSettings as contactSettingsFallback } from "@/lib/content/contact-settings";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { Container } from "@/components/ui/Container";

export default async function NotFound() {
  const contactSettings = await getContactSettings(contactSettingsFallback);

  const site = siteText(await getSiteContent());

  const lang = await getLang();
  const dictionary = (await getDictionary()) ?? {};

  return (
    <LangProvider lang={lang} dictionary={dictionary}>
    <div className="site" lang={lang}>
      <nav aria-label="Language" className="border-b border-gold/15 px-4 py-2 sm:px-6 lg:px-8">
        <LanguageSwitch />
      </nav>
      <Header currentSlug="__none__" site={site} />
      <main className="bg-graphite py-24 text-center">
        <Container>
          <h1 className="font-heading text-3xl font-semibold text-gold">{site.text("notFound.title")}</h1>
          <p className="mt-4 text-ivory">
            {site.text("notFound.body")}
          </p>
          <div className="mt-8 flex justify-center gap-6">
            <Link href="/" className="font-medium text-gold underline">
              {site.text("nav.home")}
            </Link>
            <Link href="/contact" className="font-medium text-gold underline">
              {site.text("nav.contact")}
            </Link>
          </div>
        </Container>
      </main>
      <Footer contactSettings={contactSettings} site={site} />
    </div>
    </LangProvider>
  );
}
