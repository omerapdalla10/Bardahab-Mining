export const AREAS_OF_INTEREST = [
  "gold-supply",
  "offtake",
  "partnership",
  "general",
] as const;

export type AreaOfInterest = (typeof AREAS_OF_INTEREST)[number];

export const AREA_LABELS: Record<AreaOfInterest, string> = {
  "gold-supply": "Gold Supply",
  offtake: "Bullion / Mineral Offtake",
  partnership: "Exploration & Investment Partnership",
  general: "General Inquiry",
};

export const AREA_TO_DESK: Record<AreaOfInterest, "general" | "trading" | "projects"> = {
  "gold-supply": "trading",
  offtake: "trading",
  partnership: "projects",
  general: "general",
};

export const SITE_NAV = [
  { slug: "", menuLabel: "Home", href: "/" },
  { slug: "about", menuLabel: "About Us", href: "/about" },
  {
    slug: "our-business",
    menuLabel: "Our Business",
    href: "/our-business",
    // Drop-down. The last part of each address is the division's slug in the page content.
    children: [
      { menuLabel: "Business overview", href: "/our-business" },
      { menuLabel: "Gold Trading & Refining", href: "/our-business/gold" },
      { menuLabel: "Mineral Trading & Procurement", href: "/our-business/minerals" },
      { menuLabel: "Mining Development", href: "/our-business/mining-development" },
    ],
  },
  { slug: "minerals", menuLabel: "Mineral Portfolio", href: "/minerals" },
  { slug: "operations", menuLabel: "Operations & Projects", href: "/operations" },
  { slug: "governance", menuLabel: "Governance", href: "/governance" },
  { slug: "contact", menuLabel: "Contact Us", href: "/contact" },
] as const;
