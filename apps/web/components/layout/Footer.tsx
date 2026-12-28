import Image from "next/image";
import Link from "next/link";
import type { ContactSettings, PageText } from "@bardahab/shared";
import { buildNav } from "@/lib/content/site";
import { Container } from "../ui/Container";

const LINK = "hover:text-gold hover:underline";

export function Footer({ contactSettings, site }: { contactSettings: ContactSettings; site: PageText }) {
  const social = site.list("footer.social").filter((link) => link.label && link.href);
  const { companyName, streetAddress, city, phone, hours, desks } = contactSettings;
  const telHref = phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : null;
  const deskRows = [
    [site.text("desk.general"), desks.general],
    [site.text("desk.trading"), desks.trading],
    [site.text("desk.projects"), desks.projects],
  ];

  return (
    <footer className="on-navy border-t-4 border-gold bg-graphite pb-8 pt-14 text-ivory">
      <Container>
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.3fr]">
          <div>
            <Image src={site.image("logo.dark")?.url ?? "/brand/logo.png"} alt="" width={720} height={210} className="h-14 w-auto" />
            <p className="mt-5 font-medium">{companyName}</p>
            {/* CON-06: an empty address/phone hides its line — never a placeholder. */}
            {streetAddress && <p>{streetAddress}</p>}
            <p>{city}</p>
            <p className="mt-4 text-sm font-medium text-gold">{site.text("footer.hoursLabel")}</p>
            <p>{hours}</p>
            {telHref && (
              <p>
                <a className={LINK} href={telHref}>
                  {phone}
                </a>
              </p>
            )}
          </div>

          <nav aria-label="Footer">
            <ul className="space-y-2">
              {buildNav(site).map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={LINK}>
                    {item.menuLabel}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="font-medium text-gold">{site.text("footer.desksLabel")}</p>
            <ul className="mt-2 space-y-3">
              {deskRows.map(([label, email]) => (
                <li key={label}>
                  <span className="block text-sm">{label}</span>
                  <a className={`${LINK} break-all font-medium`} href={`mailto:${email}`}>
                    {email}
                  </a>
                </li>
              ))}
            </ul>
            {social.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-4">
                {social.map((link, i) => (
                  <li key={i}>
                    <a className={LINK} href={link.href} target="_blank" rel="noreferrer">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-gold/20 pt-6 text-sm sm:flex-row sm:justify-between">
          <p>
            &copy; {new Date().getFullYear()} {companyName}
          </p>
          <nav aria-label="Legal" className="flex gap-4">
            <Link href="/privacy" className={LINK}>
              {site.text("nav.privacy")}
            </Link>
            <Link href="/terms" className={LINK}>
              {site.text("nav.terms")}
            </Link>
          </nav>
        </div>
      </Container>
    </footer>
  );
}
