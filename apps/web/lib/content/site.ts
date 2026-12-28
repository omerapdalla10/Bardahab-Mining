import { pageText, SITE_NAV, type Page, type PageText } from "@bardahab/shared";
import { getPage } from "./api";

const EMPTY_SITE: Page = { slug: "site", menuLabel: "", seoTitle: "", seoDescription: "", sections: [] };

/** Header and footer wording, edited under "Header & footer" in the admin area. */
export async function getSiteContent() {
  return (await getPage("site", EMPTY_SITE)).content;
}

const NAV_KEYS: Record<string, string> = {
  "/": "nav.home",
  "/about": "nav.about",
  "/our-business": "nav.business",
  "/our-business/gold": "nav.gold",
  "/our-business/minerals": "nav.mineralTrading",
  "/our-business/mining-development": "nav.mining",
  "/minerals": "nav.minerals",
  "/operations": "nav.operations",
  "/governance": "nav.governance",
  "/contact": "nav.contact",
};

export type NavItem = { slug: string; href: string; menuLabel: string; children?: { href: string; menuLabel: string }[] };

/** The addresses are fixed; only the menu names can be changed. */
export function buildNav(site: PageText): NavItem[] {
  return SITE_NAV.map((item) => ({
    slug: item.slug,
    href: item.href,
    menuLabel: site.text(NAV_KEYS[item.href]),
    children:
      "children" in item
        ? item.children.map((child) => ({
            href: child.href,
            menuLabel: site.text(child.href === item.href ? "nav.businessOverview" : NAV_KEYS[child.href]),
          }))
        : undefined,
  }));
}

export const siteText = (content: Page["content"]) => pageText("site", content);
