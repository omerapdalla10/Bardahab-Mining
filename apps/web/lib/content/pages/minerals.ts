import type { Page } from "@bardahab/shared";

// C-5 (open item): the content document says all minerals are "actively sourced
// and traded"; softened here pending per-item confirmation, instead of asserting
// an unconfirmed absolute.
// C-6 (open item): "Gold & Silver Doré" names silver but the description only
// covered gold — silver is now named explicitly in the specification text.
export const mineralsPage: Page = {
  slug: "minerals",
  menuLabel: "Mineral Portfolio",
  seoTitle: "Mineral Portfolio & Strategic Commodities",
  seoDescription:
    "Precious metals, base and energy-transition metals, industrial minerals, and gemstones sourced across the Horn of Africa.",
  sections: [
    {
      type: "richText",
      body: [
        {
          type: "paragraph",
          text: "Beyond precious metals, Bardahab Mining Corporation sources, grades, and trades high-demand industrial, energy-transition, and specialty minerals across East Africa and the Horn of Africa.",
        },
      ],
    },
    {
      type: "commodityList",
      commodities: [
        {
          slug: "precious-metals",
          category: "Precious Metals",
          specifications:
            "Raw alluvial and hard-rock gold and silver, smelted doré bars, and refined investment-grade bullion assayed to international purity standards.",
          order: 1,
          visible: true,
        },
        {
          slug: "base-energy-transition-metals",
          category: "Base & Energy-Transition Metals",
          specifications:
            "Copper ore and concentrates (including oxide and sulfide mineralization), lithium-bearing pegmatites (spodumene/lepidolite), tin (cassiterite), and tantalum-niobium (coltan).",
          order: 2,
          visible: true,
        },
        {
          slug: "industrial-minerals",
          category: "Industrial Minerals",
          specifications:
            "High-purity quartz, feldspar, gypsum, and heavy mineral sands graded for international manufacturing and construction supply chains.",
          order: 3,
          visible: true,
        },
        {
          slug: "gemstones-specialty-minerals",
          category: "Gemstones & Specialty Minerals",
          specifications:
            "Rough emeralds, sapphires, tourmaline, aquamarine, and opal sourced through verified regional networks for international lapidary markets.",
          order: 4,
          visible: true,
        },
      ],
    },
  ],
};
