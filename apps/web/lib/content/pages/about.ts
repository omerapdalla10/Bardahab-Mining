import type { Page } from "@bardahab/shared";

export const aboutPage: Page = {
  slug: "about",
  menuLabel: "About Us",
  seoTitle: "About Us",
  seoDescription:
    "Bardahab Mining Corporation is a premier gold and mineral enterprise bridging regional producers with international institutional markets.",
  sections: [
    {
      type: "richText",
      heading: "Who We Are",
      body: [
        {
          type: "paragraph",
          text: "Bardahab Mining Corporation is a premier gold and mineral enterprise bridging regional producers with international institutional markets. Built on operational discipline, market transparency, and deep local expertise, we transform raw mineral wealth into globally competitive commodities.",
        },
      ],
    },
    {
      type: "twoColumn",
      left: {
        heading: "Our Mission",
        body: "To build a transparent, efficient, and responsible precious metals and mineral supply chain that delivers consistent value to local producers, international off-takers, and strategic partners.",
      },
      right: {
        heading: "Our Vision",
        body: "To become a leading East African mining and refining corporation recognized for institutional integrity, technical excellence, and sustainable resource development.",
      },
    },
    {
      type: "valueList",
      heading: "Core Values",
      values: [
        { title: "Integrity", body: "Conducting business with honesty and transparency." },
        {
          title: "Professionalism",
          body: "Maintaining high standards in commercial and operational activities.",
        },
        {
          title: "Accountability",
          body: "Taking responsibility for business decisions and commitments.",
        },
        {
          title: "Partnership",
          body: "Building lasting relationships with suppliers, customers and business partners.",
        },
        {
          title: "Responsible Development",
          body: "Supporting responsible approaches to mineral resource development.",
        },
        { title: "Growth", body: "Pursuing long-term commercial and operational development." },
      ],
    },
  ],
};
