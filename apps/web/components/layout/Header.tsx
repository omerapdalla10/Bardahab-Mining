import Image from "next/image";
import Link from "next/link";
import type { PageText } from "@bardahab/shared";
import { buildNav } from "@/lib/content/site";
import { LanguageSwitch } from "./LanguageSwitch";
import { MobileMenu } from "./MobileMenu";
import { NavDropdown } from "./NavDropdown";
import { PartnerButton } from "./PartnerButton";
import { ThemeToggle } from "./ThemeToggle";

export function Header({ currentSlug, site }: { currentSlug: string; site: PageText }) {
  const nav = buildNav(site);
  const partner = { label: site.text("partner.label"), href: site.text("partner.href") };

  return (
    <header className="sticky top-0 z-40 border-b border-gold/20 bg-graphite/95 backdrop-blur">
      {/* Wider than the page content so the menu and buttons fit on one line. */}
      <div className="mx-auto w-full max-w-[96rem] px-3 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between gap-1.5 sm:gap-3">
          <Link href="/" aria-label="Bardahab Mining Corporation — Home" className="flex shrink-0 items-center">
            <Image
              src={site.image("logo.dark")?.url ?? "/brand/logo.png"}
              alt="Bardahab Mining Corporation"
              width={720}
              height={210}
              priority
              className="logo-dark h-[1.875rem] w-auto sm:h-12 xl:h-10 2xl:h-12"
            />
            <Image
              src={site.image("logo.light")?.url ?? "/brand/logo-on-light.png"}
              alt="Bardahab Mining Corporation"
              width={720}
              height={210}
              priority
              className="logo-light h-[1.875rem] w-auto sm:h-12 xl:h-10 2xl:h-12"
            />
          </Link>

          <nav aria-label="Primary" className="hidden xl:block">
            <ul className="flex items-center gap-3 whitespace-nowrap text-[0.8125rem] 2xl:gap-5 2xl:text-[0.9375rem]">
              {nav.map((item) =>
                item.children ? (
                  <NavDropdown
                    key={item.href}
                    label={item.menuLabel}
                    items={item.children}
                    active={item.slug === currentSlug}
                  />
                ) : (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={item.slug === currentSlug ? "page" : undefined}
                      className="block border-b-2 border-transparent py-2 font-medium text-ivory transition hover:border-gold/60 aria-[current=page]:border-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold aria-[current=page]:text-gold"
                    >
                      {item.menuLabel}
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <ThemeToggle />
            <LanguageSwitch />
            <PartnerButton {...partner} className="hidden sm:inline-flex" />
            <MobileMenu currentSlug={currentSlug} nav={nav} partner={partner} />
          </div>
        </div>
      </div>
    </header>
  );
}
