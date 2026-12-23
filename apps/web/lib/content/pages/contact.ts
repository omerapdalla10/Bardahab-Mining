import type { Page } from "@bardahab/shared";

export const contactPage: Page = {
  slug: "contact",
  menuLabel: "Contact Us",
  seoTitle: "Contact Us",
  seoDescription:
    "Reach Bardahab Mining Corporation's trading, exploration and general inquiry desks.",
  sections: [
    {
      type: "richText",
      body: [
        {
          type: "paragraph",
          text: "Whether you are a gold or mineral supplier, an international off-taker, or a strategic investment partner, our corporate team is ready to connect.",
        },
      ],
    },
    { type: "contactPanel" },
    { type: "inquiryForm" },
  ],
};
