import type { Page } from "@bardahab/shared";

// C-3, C-4 (open items): absolute claims ("every supplier", confirmed OECD
// alignment) are softened to commitments pending Bardahab's written
// confirmation that records support them, per the design doc's own guidance.
export const governancePage: Page = {
  slug: "governance",
  menuLabel: "Governance",
  seoTitle: "Governance & Responsible Sourcing",
  seoDescription:
    "Our commitment to ethical, transparent, and compliant gold and mineral supply chains.",
  sections: [
    {
      type: "richText",
      heading: "Commitment to Ethical & Transparent Operations",
      body: [
        {
          type: "paragraph",
          text: "At Bardahab Mining Corporation, institutional trust is the foundation of our business. We hold ourselves to rigorous international compliance, traceability, and environmental standards across our gold and mineral supply chains.",
        },
        {
          type: "heading",
          level: 3,
          text: "Know Your Customer (KYC) & Anti-Money Laundering (AML)",
        },
        {
          type: "paragraph",
          text: "We maintain due diligence protocols across our procurement and trading activities, including identity verification, licensing checks, and source-of-origin documentation, to support regulatory compliance and help prevent illicit trade.",
        },
        {
          type: "heading",
          level: 3,
          text: "Conflict-Free & Traceable Supply Chains",
        },
        {
          type: "paragraph",
          text: "Our sourcing practices are guided by the OECD Due Diligence Guidance for Responsible Supply Chains of Minerals from Conflict-Affected and High-Risk Areas. We work to document mineral lots from point of origin through assaying, refining, and export.",
        },
        {
          type: "link",
          text: "Read the OECD Due Diligence Guidance for Responsible Supply Chains of Minerals from Conflict-Affected and High-Risk Areas",
          href: "https://www.oecd.org/en/topics/sub-issues/responsible-mineral-supply-chains.html",
        },
      ],
    },
    {
      type: "valueList",
      heading: "Environmental & Community Stewardship",
      values: [
        {
          title: "Responsible Processing",
          body: "Minimizing chemical footprint and enforcing safe handling protocols during smelting, assaying, and refining operations.",
        },
        {
          title: "Artisanal & Local Empowerment",
          body: "Supporting local mining communities with fair, assay-backed pricing, transparent weighing, and technical guidance on safer, cleaner extraction practices.",
        },
        {
          title: "Sustainable Exploration",
          body: "Conducting early-stage geological surveys with minimal ecological disturbance and strict adherence to national environmental regulations.",
        },
      ],
    },
    {
      type: "documentList",
      heading: "Policy Documents",
      documents: [],
    },
  ],
};

export const OECD_GUIDANCE_URL =
  "https://www.oecd.org/en/topics/sub-issues/responsible-mineral-supply-chains.html";
