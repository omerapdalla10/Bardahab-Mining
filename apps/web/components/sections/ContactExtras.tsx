"use client";

import { useT } from "../i18n";
import { useEffect, useState } from "react";

/** Copies a desk's email address, for visitors without an email program set up. */
export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const t = useT();

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // The address is on screen, so it can still be selected by hand.
    }
  }

  return (
    <button type="button" onClick={copy} className="text-sm underline hover:text-gold">
      <span aria-live="polite">{t(copied ? "Copied" : "Copy email")}</span>
      <span className="sr-only"> {email}</span>
    </button>
  );
}

/** The time at head office, so visitors abroad know when to expect an answer. */
export function OfficeTime() {
  const [time, setTime] = useState("");
  const t = useT();

  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-GB", {
      weekday: "long",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Africa/Mogadishu",
    });
    const tick = () => setTime(format.format(new Date()));
    tick();
    const timer = setInterval(tick, 30_000);
    return () => clearInterval(timer);
  }, []);

  if (!time) return null;
  return <p className="mt-1 text-sm text-ivory/80">{t("Office time now")}: {time.replace(/^[A-Za-z]+/, t)} (EAT)</p>;
}
