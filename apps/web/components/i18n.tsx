"use client";

import { createContext, useCallback, useContext, type ReactNode } from "react";
import type { Dictionary, Lang } from "@/lib/i18n/translate";

const Context = createContext<{ lang: Lang; dictionary: Dictionary }>({ lang: "en", dictionary: {} });

export function LangProvider({ lang, dictionary, children }: { lang: Lang; dictionary: Dictionary; children: ReactNode }) {
  return <Context value={{ lang, dictionary }}>{children}</Context>;
}

export const useLang = () => useContext(Context).lang;

/** For wording written in a component. English is the key and the fallback. */
export function useT() {
  const { dictionary } = useContext(Context);
  return useCallback((english: string) => (Object.hasOwn(dictionary, english) ? dictionary[english] : english), [dictionary]);
}

export function T({ children }: { children: string }) {
  return useT()(children);
}
