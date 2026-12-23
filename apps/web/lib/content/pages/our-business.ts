import type { Page } from "@bardahab/shared";

// C-1 (open item): refining is described two ways in the content document —
// "transforms into high-purity bullion" vs "refining preparation" for other
// refineries. Used as supplied in Appendix B §3 pending Bardahab's confirmation.
export const ourBusinessPage: Page = {
  slug: "our-business",
  menuLabel: "Our Business",
  seoTitle: "Our Business",
  seoDescription:
    "Three complementary divisions capturing value across the precious metals and mineral supply chain.",
  sections: [
    {
      type: "richText",
      body: [
        {
          type: "paragraph",
          text: "We operate across three complementary divisions designed to capture value across the precious metals and mineral supply chain:",
        },
      ],
    },
    {
      type: "division",
      divisions: [
        {
          slug: "gold",
          title: "Gold Trading & Refining",
          body: "We manage the end-to-end precious metals value chain, encompassing responsible local procurement, smelting, assaying, and precision refining. By transforming raw and doré gold into high-purity bullion, we ensure a transparent, compliant supply chain serving both domestic institutions and international bullion markets.",
          inquiryArea: "gold-supply",
        },
        {
          slug: "minerals",
          title: "Mineral Trading & Procurement",
          body: "We specialize in the strategic acquisition, aggregation, quality grading, and commercial distribution of industrial and strategic minerals. Through disciplined sourcing networks and streamlined export logistics, we connect regional mineral producers directly with global industrial off-takers.",
          inquiryArea: "offtake",
        },
        {
          slug: "mining-development",
          // BUS-04: described as in development, not current production.
          title: "Mining Development",
          body: "Bardahab aims to pursue opportunities in mineral exploration, geological assessment and mining project development. We are expanding our upstream footprint through targeted geological assessments, concession acquisition, and preliminary resource evaluation, advancing early-stage prospects toward bankable feasibility and future production.",
          note: "In development",
          inquiryArea: "partnership",
        },
      ],
    },
  ],
};
