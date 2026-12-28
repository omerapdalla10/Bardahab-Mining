"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

/** A menu item with a list under it. Opens on mouse hover, click, tap or keyboard. */
export function NavDropdown({
  label,
  items,
  active,
}: {
  label: string;
  items: readonly { menuLabel: string; href: string }[];
  active: boolean;
}) {
  const [open, setOpen] = useState(false);
  const hovering = useRef(false);
  const button = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <li
      className="relative"
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        hovering.current = true;
        setOpen(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "mouse") return;
        hovering.current = false;
        setOpen(false);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        // A mouse click on an already hovered menu must not close it again.
        onClick={(e) => setOpen((v) => (hovering.current && e.detail > 0 ? true : !v))}
        className={`flex items-center gap-1 border-b-2 py-2 font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
          active ? "border-gold text-gold" : "border-transparent text-ivory hover:border-gold/60"
        }`}
      >
        {label}
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true" className={open ? "rotate-180" : ""}>
          <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {/* pt-3 bridges the gap so the mouse can travel from the button to the list. */}
      <div id={listId} hidden={!open} className="absolute left-0 top-full z-50 pt-3">
        <ul className="w-72 border border-gold/30 bg-graphite p-2 shadow-xl">
          {items.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={pathname === item.href ? "page" : undefined}
                className="block px-3 py-3 text-base text-ivory hover:bg-ivory/10 aria-[current=page]:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
              >
                {item.menuLabel}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}
