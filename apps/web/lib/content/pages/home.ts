import type { Page } from "@bardahab/shared";

export const homePage: Page = {
  slug: "",
  menuLabel: "Home",
  seoTitle: "Bardahab Mining Corporation",
  seoDescription:
    "Connecting East African Gold & Mineral Resources to Global Markets.",
  sections: [
    {
      type: "hero",
      headline: "Connecting East African Gold & Mineral Resources to Global Markets",
      intro:
        "Bardahab Mining Corporation is an integrated precious metals and mineral enterprise specializing in responsible gold trading, precision refining, strategic mineral procurement, and upstream resource development.",
      primaryCta: { label: "Explore Our Business", href: "/our-business" },
      secondaryCta: {
        label: "Partner With Us",
        href: "/contact?area=partnership#inquiry",
      },
    },
    {
      type: "pillars",
      pillars: [
        {
          title: "Integrated Value Chain",
          body: "From local sourcing and metallurgical refining to international bullion and mineral placement.",
          link: { label: "Our Business", href: "/our-business" },
        },
        {
          title: "Responsible & Compliant Sourcing",
          body: "Transparent procurement networks built on strict traceability, assay accuracy, and international compliance standards.",
          link: { label: "Governance", href: "/governance" },
        },
        {
          title: "Strategic Growth",
          body: "Expanding into upstream geological exploration to unlock long-term mineral value across the region.",
          link: { label: "Operations & Projects", href: "/operations" },
        },
      ],
    },
  ],
};
