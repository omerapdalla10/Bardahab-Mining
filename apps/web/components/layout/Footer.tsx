import Link from "next/link";
import type { ContactSettings } from "@bardahab/shared";
import { Container } from "../ui/Container";

export function Footer({ contactSettings }: { contactSettings: ContactSettings }) {
  const { companyName, streetAddress, city, phone, hours, desks } = contactSettings;
  const telHref = phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : null;

  return (
    <footer className="border-t border-gold/20 bg-graphite py-12 text-ivory">
      <Container>
        <div className="grid gap-8 sm:grid-cols-3">
          <div>
            <p className="font-heading text-lg text-gold">{companyName}</p>
            {/* CON-06: an empty address/phone hides its line — never a placeholder. */}
            {streetAddress && <p>{streetAddress}</p>}
            <p>{city}</p>
          </div>
          <div>
            <p className="font-medium text-gold">Desks</p>
            <ul className="space-y-1">
              <li>
                General Inquiries:{" "}
                <a className="hover:underline" href={`mailto:${desks.general}`}>
                  {desks.general}
                </a>
              </li>
              <li>
                Trading &amp; Offtake:{" "}
                <a className="hover:underline" href={`mailto:${desks.trading}`}>
                  {desks.trading}
                </a>
              </li>
              <li>
                Exploration &amp; JVs:{" "}
                <a className="hover:underline" href={`mailto:${desks.projects}`}>
                  {desks.projects}
                </a>
              </li>
            </ul>
          </div>
          <div>
            <p className="font-medium text-gold">Hours</p>
            <p>{hours}</p>
            {telHref && (
              <p>
                <a className="hover:underline" href={telHref}>
                  {phone}
                </a>
              </p>
            )}
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-gold/20 pt-6 text-sm sm:flex-row sm:justify-between">
          <p>
            &copy; {new Date().getFullYear()} {companyName}
          </p>
          <nav aria-label="Legal" className="flex gap-4">
            <Link href="/privacy" className="hover:underline">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:underline">
              Terms of Use
            </Link>
          </nav>
        </div>
      </Container>
    </footer>
  );
}
