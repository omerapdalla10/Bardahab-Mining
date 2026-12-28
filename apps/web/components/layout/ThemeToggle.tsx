"use client";

import { T } from "../i18n";
import { THEME_KEY } from "@/lib/theme";

/** Switches between the dark and light look. Which icon shows is decided in CSS. */
export function ThemeToggle() {
  function toggle() {
    const root = document.documentElement;
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Storage blocked: the choice still applies until the page is closed.
    }
  }

  const icon = {
    width: 16,
    height: 16,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  } as const;

  return (
    <button
      type="button"
      onClick={toggle}
      title="Light / dark mode"
      className="inline-flex h-[2.125rem] w-[2.125rem] shrink-0 cursor-pointer items-center justify-center rounded-full border border-gold/50 bg-ivory/5 text-gold shadow-sm transition hover:bg-gold/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
    >
      <span className="sr-only"><T>Switch light or dark mode</T></span>
      <svg {...icon} className="theme-sun">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
      <svg {...icon} className="theme-moon">
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
      </svg>
    </button>
  );
}
