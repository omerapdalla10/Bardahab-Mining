import Image from "next/image";
import Link from "next/link";
import { SITE_NAV } from "@bardahab/shared";
import { Container } from "../ui/Container";
import { MobileMenu } from "./MobileMenu";

export function Header({ currentSlug }: { currentSlug: string }) {
  return (
    <header className="relative border-b border-gold/20 bg-graphite">
      <Container>
        <div className="flex h-20 items-center justify-between">
          <Link href="/" aria-label="Bardahab Mining Corporation — Home" className="flex items-center">
            <Image
              src="/brand/logo-on-graphite.jpg"
              alt="Bardahab Mining Corporation"
              width={220}
              height={55}
              priority
              className="h-10 w-auto sm:h-12"
            />
          </Link>

          <nav aria-label="Primary" className="hidden md:block">
            <ul className="flex items-center gap-8">
              {SITE_NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={item.slug === currentSlug ? "page" : undefined}
                    className="font-medium text-ivory hover:underline hover:decoration-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold aria-[current=page]:text-gold"
                  >
                    {item.menuLabel}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <MobileMenu currentSlug={currentSlug} />
        </div>
      </Container>
    </header>
  );
}
