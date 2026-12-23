"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { SITE_NAV } from "@bardahab/shared";

export function MobileMenu({ currentSlug }: { currentSlug: string }) {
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
    <div className="md:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center justify-center rounded-sm p-2 text-ivory focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
      >
        <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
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
            {SITE_NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={item.slug === currentSlug ? "page" : undefined}
                  className="block px-2 py-3 text-ivory hover:underline aria-[current=page]:text-gold"
                >
                  {item.menuLabel}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
