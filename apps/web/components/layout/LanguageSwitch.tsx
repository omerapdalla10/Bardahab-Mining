"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { LANG_COOKIE, type Lang } from "@/lib/i18n/translate";
import { useLang } from "../i18n";

const LANGUAGES: { code: Lang; short: string; name: string }[] = [
  { code: "en", short: "EN", name: "English" },
  { code: "so", short: "SO", name: "Soomaali" },
];

/** The English / Somali button. The choice is remembered for a year. */
export function LanguageSwitch() {
  const lang = useLang();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function choose(code: Lang) {
    document.cookie = `${LANG_COOKIE}=${code}; path=/; max-age=31536000; samesite=lax`;
    startTransition(() => router.refresh());
  }

  return (
    <div
      role="group"
      aria-label="Language / Luqadda"
      className={`inline-flex shrink-0 items-center gap-0.5 rounded-full border border-gold/50 bg-ivory/5 p-[3px] shadow-sm transition-opacity sm:gap-1 ${pending ? "opacity-60" : ""}`}
    >
      {/* Left out on phones, where the header has no room for it. */}
      <svg aria-hidden="true" viewBox="0 0 24 24" className="mx-1 hidden h-4 w-4 fill-none stroke-gold sm:block" strokeWidth="1.7">
        <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9S14.5 18.5 12 21c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3Z" />
      </svg>
      {LANGUAGES.map((language) => (
        <button
          key={language.code}
          type="button"
          lang={language.code}
          aria-pressed={lang === language.code}
          onClick={() => choose(language.code)}
          className="cursor-pointer rounded-full px-2.5 py-1 text-xs font-bold tracking-wide text-ivory transition hover:bg-ivory/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold aria-pressed:bg-gold aria-pressed:text-graphite sm:px-3"
        >
          {language.short}
          <span className="sr-only"> {language.name}</span>
        </button>
      ))}
    </div>
  );
}
