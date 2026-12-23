import type { Page } from "@bardahab/shared";

// LEG-03: draft only — Bardahab's legal adviser must approve before launch.
export const termsPage: Page = {
  slug: "terms",
  menuLabel: "Terms of Use",
  seoTitle: "Terms of Use",
  seoDescription: "Terms governing use of this website.",
  sections: [
    {
      type: "richText",
      body: [
        {
          type: "paragraph",
          text: "This Terms of Use page is a draft pending legal review (LEG-03).",
        },
        {
          type: "paragraph",
          text: "The content on this website is provided for general information purposes only and does not constitute an offer to buy, sell, or invest in gold, minerals, or any related security or instrument. Nothing on this website should be relied upon as financial, legal, or investment advice.",
        },
        {
          type: "paragraph",
          text: "Submitting an inquiry through this website does not create any binding commercial agreement between you and Bardahab Mining Corporation.",
        },
      ],
    },
  ],
};
