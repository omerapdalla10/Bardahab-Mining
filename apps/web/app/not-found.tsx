import Link from "next/link";
import { getContactSettings } from "@/lib/content/api";
import { contactSettings as contactSettingsFallback } from "@/lib/content/contact-settings";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { Container } from "@/components/ui/Container";

export default async function NotFound() {
  const contactSettings = await getContactSettings(contactSettingsFallback);

  return (
    <>
      <Header currentSlug="__none__" />
      <main className="bg-graphite py-24 text-center">
        <Container>
          <h1 className="font-heading text-3xl font-semibold text-gold">Page not found</h1>
          <p className="mt-4 text-ivory">
            The page you are looking for does not exist or may have moved.
          </p>
          <div className="mt-8 flex justify-center gap-6">
            <Link href="/" className="font-medium text-gold underline">
              Home
            </Link>
            <Link href="/contact" className="font-medium text-gold underline">
              Contact Us
            </Link>
          </div>
        </Container>
      </main>
      <Footer contactSettings={contactSettings} />
    </>
  );
}
