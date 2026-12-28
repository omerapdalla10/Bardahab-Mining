"use client";

import { T } from "../i18n";
import Link from "next/link";
import { useEffect, useId, useState } from "react";
import type { NavItem } from "@/lib/content/site";
import { PartnerButton } from "./PartnerButton";

export function MobileMenu({
  currentSlug,
  nav,
  partner,
}: {
  currentSlug: string;
  nav: NavItem[];
  partner: { label: string; href: string };
}) {
  const [open, setOpen] = useState(false);
  const menuId = useId();

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="xl:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center justify-center rounded-sm p-2 text-ivory focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
      >
        <span className="sr-only"><T>{open ? "Close menu" : "Open menu"}</T></span>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          {open ? (
            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          ) : (
            <path
              d="M4 7h16M4 12h16M4 17h16"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          )}
        </svg>
      </button>

      {open && (
        <nav id={menuId} aria-label="Mobile" className="absolute inset-x-0 top-full border-t border-gold/20 bg-graphite">
          <ul className="flex flex-col px-4 py-2">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={item.slug === currentSlug ? "page" : undefined}
                  className="block px-2 py-3 text-ivory hover:underline aria-[current=page]:text-gold"
                >
                  {item.menuLabel}
                </Link>
                {item.children && (
                  <ul className="ml-4 border-l border-gold/30">
                    {item.children
                      .filter((child) => child.href !== item.href)
                      .map((child) => (
                        <li key={child.href}>
                          <Link
                            href={child.href}
                            onClick={() => setOpen(false)}
                            className="block px-3 py-2 text-sm text-ivory hover:underline"
                          >
                            {child.menuLabel}
                          </Link>
                        </li>
                      ))}
                  </ul>
                )}
              </li>
            ))}
            <li className="py-3 sm:hidden">
              <PartnerButton {...partner} className="flex w-full" onClick={() => setOpen(false)} />
            </li>
          </ul>
        </nav>
      )}
    </div>
  );
}
