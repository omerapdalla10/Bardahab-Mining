import type { Page } from "@bardahab/shared";

// LEG-03: draft only — Bardahab's legal adviser must approve before launch,
// and must confirm which data protection laws apply (PRV-03).
export const privacyPage: Page = {
  slug: "privacy",
  menuLabel: "Privacy Policy",
  seoTitle: "Privacy Policy",
  seoDescription: "What this website collects, why, and how to request access or deletion.",
  sections: [
    {
      type: "richText",
      body: [
        {
          type: "paragraph",
          text: "This Privacy Policy is a draft pending legal review (LEG-03) and will be updated to confirm which data protection laws apply, including for visitors outside Somaliland (PRV-03).",
        },
        { type: "heading", level: 2, text: "What we collect" },
        {
          type: "paragraph",
          text: "When you submit our inquiry form, we collect your name, optional company name, email address and/or phone number, area of interest, message, and the date and time of your consent. We do not collect identity documents, bank details, or payment information through this website.",
        },
        { type: "heading", level: 2, text: "Why we collect it" },
        {
          type: "paragraph",
          text: "To respond to your inquiry and route it to the relevant desk (General Inquiries, Trading & Offtake, or Exploration & JVs).",
        },
        { type: "heading", level: 2, text: "How long we keep it" },
        {
          type: "paragraph",
          text: "Inquiry records are deleted or made anonymous 24 months after the inquiry is closed, unless Bardahab sets another period. Suspected spam submissions are deleted after 30 days.",
        },
        { type: "heading", level: 2, text: "Who receives it" },
        {
          type: "paragraph",
          text: "Authorized Bardahab staff who handle inquiries for the relevant desk, and the service providers who host this website, deliver email, and provide analytics.",
        },
        { type: "heading", level: 2, text: "Your rights" },
        {
          type: "paragraph",
          text: "You may ask us to find, export, or delete your personal data by contacting info@bardahab.com.",
        },
      ],
    },
  ],
};
