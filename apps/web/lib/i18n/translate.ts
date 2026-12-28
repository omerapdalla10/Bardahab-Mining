import { PAGE_FIELDS, type ListRow, type Page } from "@bardahab/shared";
import { SOMALI } from "./so";

export type Lang = "en" | "so";
export type Dictionary = Record<string, string>;
export const LANG_COOKIE = "lang";

// Addresses, identifiers and the translation list itself are never translated.
const SKIP = new Set(["type", "slug", "href", "url", "mediaUrl", "inquiryArea", "id", "translations"]);

/** The built-in wording, with the staff's own entries taking priority. */
export function dictionaryWith(rows: ListRow[] = []): Dictionary {
  const own = rows.filter((row) => row.en?.trim() && row.so?.trim()).map((row) => [row.en.trim(), row.so.trim()]);
  return { ...SOMALI, ...Object.fromEntries(own) };
}

/** Replaces every sentence that has a translation; the rest stays as written. */
export function translate<T>(value: T, dictionary: Dictionary): T {
  if (typeof value === "string") {
    const key = value.trim();
    return (Object.hasOwn(dictionary, key) ? dictionary[key] : value) as T;
  }
  if (Array.isArray(value)) return value.map((item) => translate(item, dictionary)) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, SKIP.has(key) ? item : translate(item, dictionary)]),
    ) as T;
  }
  return value;
}

/** Fills in the designed wording first, so that it gets translated too. */
export function translatePage(page: Page, dictionary: Dictionary): Page {
  const fields = (PAGE_FIELDS[page.slug || "home"] ?? []).flatMap((group) => group.fields);
  const content = { ...Object.fromEntries(fields.map((f) => [f.key, f.default])), ...page.content };
  return translate({ ...page, content }, dictionary);
}
