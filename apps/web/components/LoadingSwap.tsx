"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useT } from "./i18n";
import { PageSkeleton } from "./PageSkeleton";

/**
 * Shows the loading shapes in place of the page while the next one is fetched.
 * Done on the click rather than with a route "loading" file, so that the first
 * visit still shows its text with scripts off.
 */
export function LoadingSwap({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [leaving, setLeaving] = useState<{ from: string; to: string } | null>(null);
  const t = useT();

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function onClick(event: MouseEvent) {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element).closest("a[href]");
      if (!(link instanceof HTMLAnchorElement) || link.target === "_blank" || link.hasAttribute("download")) return;
      const next = new URL(link.href);
      // Links within the same page, to email or to another site load nothing here.
      if (next.origin !== location.origin || next.pathname === location.pathname) return;
      if (next.pathname.startsWith("/uploads")) return;
      clearTimeout(timer);
      // A page that arrives at once should not flash the placeholder.
      timer = setTimeout(() => {
        setLeaving({ from: location.pathname, to: next.pathname });
        window.scrollTo({ top: 0 });
      }, 120);
    }
    document.addEventListener("click", onClick, true);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("click", onClick, true);
    };
  }, [pathname]);

  return leaving?.from === pathname ? (
    <div className="min-h-screen">
      <PageSkeleton path={leaving.to} label={t("Loading")} />
    </div>
  ) : (
    children
  );
}
