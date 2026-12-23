import type { Page } from "@bardahab/shared";

// C-3 (open item): "every batch" is an absolute claim; softened pending
// confirmation that records support it (banks/refiners may ask for proof).
export const operationsPage: Page = {
  slug: "operations",
  menuLabel: "Operations & Projects",
  seoTitle: "Operations & Projects",
  seoDescription:
    "Regional sourcing, processing and export logistics, and an upstream exploration pipeline in development.",
  sections: [
    {
      type: "richText",
      heading: "Regional Sourcing & Aggregation Network",
      body: [
        {
          type: "paragraph",
          text: "Bardahab Mining Corporation maintains active procurement channels working directly with artisanal, small-scale, and commercial miners. Our regional collection points ensure fair, transparent valuation based on verified assay results, providing miners with reliable market access while securing consistent supply volumes.",
        },
      ],
    },
    {
      type: "richText",
      heading: "Processing, Assaying & Export Logistics",
      body: [
        {
          type: "paragraph",
          text: "Our downstream operations focus on quality verification, smelting, and refining preparation. Batches undergo documentation, purity testing, and regulatory clearance to meet the compliance and delivery requirements of international refineries and industrial buyers.",
        },
      ],
    },
    {
      type: "initiativeList",
      heading: "Upstream Exploration Pipeline",
      label: "In Development",
      initiatives: [
        {
          title: "Concession Assessment",
          body: "Evaluating prospective mineral belts and securing strategic exploration licenses.",
        },
        {
          title: "Geological Reconnaissance",
          body: "Conducting preliminary field surveys, sampling, and mineralization mapping to de-risk future development targets.",
        },
        {
          title: "Joint Venture Readiness",
          body: "Structuring technical and capital partnerships to advance high-potential prospects toward feasibility and future production.",
        },
      ],
    },
  ],
};
