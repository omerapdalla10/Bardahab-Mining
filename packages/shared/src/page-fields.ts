import { z } from "zod";

/*
 * Every word and picture on the public site that is not part of a page section.
 * Each field has the site's original wording as its default, so a page with
 * nothing saved looks exactly as designed. The admin editor is built from this
 * list: add a field here, read it in the component, and it becomes editable.
 */

export type ImageValue = { url: string; alt: string };
export type ListRow = Record<string, string>;
export type FieldValue = string | ImageValue | ListRow[];
export type PageContentValues = Record<string, FieldValue>;

/** Web addresses, site paths, email and phone links. Never "javascript:". */
const SAFE_URL = /^(|https?:\/\/.+|\/(?!\/).*|#.*|mailto:.+|tel:.+)$/i;

export const imageValueSchema = z.object({
  url: z.string().max(500).regex(SAFE_URL),
  alt: z.string().max(300),
});

export const pageContentValuesSchema = z.record(
  z.string().max(80),
  z.union([z.string().max(5000), imageValueSchema, z.array(z.record(z.string().max(40), z.string().max(5000))).max(1000)]),
);

export type Column = { key: string; label: string; type?: "text" | "textarea" | "url"; hint?: string };

export type Field = { key: string; label: string; hint?: string } & (
  | { type: "text" | "textarea" | "url"; default: string }
  | { type: "image"; default: ImageValue }
  | { type: "list"; default: ListRow[]; columns: Column[] }
);

export type FieldGroup = { title: string; hint?: string; part?: string; fields: Field[] };

const text = (key: string, label: string, value: string, hint?: string): Field => ({ key, label, type: "text", default: value, hint });
const area = (key: string, label: string, value: string): Field => ({ key, label, type: "textarea", default: value });
const url = (key: string, label: string, value: string): Field => ({ key, label, type: "url", default: value });
const image = (key: string, label: string, hint?: string): Field => ({
  key,
  label,
  type: "image",
  default: { url: "", alt: "" },
  hint,
});
const list = (key: string, label: string, columns: Column[], rows: ListRow[], hint?: string): Field => ({
  key,
  label,
  type: "list",
  columns,
  default: rows,
  hint,
});
const steps = (key: string, label: string, values: string[]): Field =>
  list(key, label, [{ key: "text", label: "Step" }], values.map((value) => ({ text: value })));

const cta = (heading: string, button: string, href: string): FieldGroup => ({
  title: "Bottom call to action",
  fields: [
    text("cta.eyebrow", "Small label", "Contact Bardahab"),
    text("cta.heading", "Heading", heading),
    text("cta.button", "Button text", button, "Leave empty to hide the button."),
    url("cta.href", "Button link", href),
  ],
});

const pageTitle = text("banner.title", "Page title", "", "Leave empty to use the page name.");
const banner = (eyebrow: string, withTitle = true): FieldGroup => ({
  title: "Page banner",
  fields: [text("banner.eyebrow", "Small label above the title", eyebrow), ...(withTitle ? [pageTitle] : [])],
});

const division = (slug: string, title: string, buttonText: string, more: Field[] = []): FieldGroup => ({
  title,
  part: slug,
  fields: [
    image(`${slug}.photo`, "Division photo", "Shown on Our Business and on the division's own page."),
    text(`${slug}.deskButton`, "Contact button text", buttonText),
    ...more,
  ],
});

export const PAGE_FIELDS: Record<string, FieldGroup[]> = {
  site: [
    {
      title: "Logos",
      hint: "Leave empty to keep the current Bardahab logo.",
      fields: [
        image("logo.dark", "Logo on dark backgrounds"),
        image("logo.light", "Logo on light backgrounds"),
      ],
    },
    {
      title: "Menu names",
      fields: [
        text("nav.home", "Home", "Home"),
        text("nav.about", "About", "About Us"),
        text("nav.business", "Our Business", "Our Business"),
        text("nav.businessOverview", "Business overview (drop-down)", "Business overview"),
        text("nav.gold", "Gold division (drop-down)", "Gold Trading & Refining"),
        text("nav.mineralTrading", "Mineral division (drop-down)", "Mineral Trading & Procurement"),
        text("nav.mining", "Mining division (drop-down)", "Mining Development"),
        text("nav.minerals", "Mineral Portfolio", "Mineral Portfolio"),
        text("nav.operations", "Operations", "Operations & Projects"),
        text("nav.governance", "Governance", "Governance"),
        text("nav.contact", "Contact", "Contact Us"),
        text("nav.privacy", "Privacy Policy (footer)", "Privacy Policy"),
        text("nav.terms", "Terms of Use (footer)", "Terms of Use"),
      ],
    },
    {
      title: "Header button",
      fields: [
        text("partner.label", "Button text", "Partner With Us", "Leave empty to hide the button."),
        url("partner.href", "Button link", "/contact?area=partnership#inquiry"),
      ],
    },
    {
      title: "Footer",
      hint: "Company name, address, phone, hours and desk emails are on the Settings screen.",
      fields: [
        text("footer.hoursLabel", "Hours label", "Hours"),
        text("footer.desksLabel", "Desks label", "Desks"),
        text("desk.general", "General desk name", "General Inquiries"),
        text("desk.trading", "Trading desk name", "Trading & Offtake"),
        text("desk.projects", "Projects desk name", "Exploration & JVs"),
        list(
          "footer.social",
          "Extra links (social media, partners)",
          [
            { key: "label", label: "Name" },
            { key: "href", label: "Web address", type: "url" },
          ],
          [],
        ),
      ],
    },
    {
      title: "“Page not found” screen",
      fields: [
        text("notFound.title", "Heading", "Page not found"),
        area("notFound.body", "Message", "The page you are looking for does not exist or may have moved."),
      ],
    },
  ],

  home: [
    {
      title: "Hero picture",
      hint: "The headline and buttons are in the Hero section below.",
      fields: [image("hero.image", "Background picture", "Optional. A wide photo works best.")],
    },
    {
      title: "Market snapshot",
      hint: "These are figures you type in. They are not a live price feed.",
      fields: [
        text("market.title", "Heading", "Market snapshot"),
        text("market.note", "Notice under the heading", "Sample data. Not a live market price."),
        list(
          "market.metals",
          "Prices (remove all to hide the strip)",
          [
            { key: "name", label: "Metal" },
            { key: "symbol", label: "Symbol" },
            { key: "price", label: "Price" },
            { key: "unit", label: "Per" },
          ],
          [
            { name: "Gold", symbol: "XAU", price: "$2,350.80", unit: "oz" },
            { name: "Silver", symbol: "XAG", price: "$28.42", unit: "oz" },
          ],
        ),
      ],
    },
    {
      title: "Value pillars heading",
      fields: [
        text("pillars.eyebrow", "Small label", "The Bardahab approach"),
        text("pillars.title", "Heading", "Our value chain"),
      ],
    },
    {
      title: "Process",
      fields: [
        text("process.eyebrow", "Small label", "Our process"),
        text("process.title", "Heading", "From mine to market"),
        steps("process.steps", "Steps", ["Sourcing", "Smelting", "Assaying", "Refining", "Export"]),
      ],
    },
    {
      title: "Divisions and minerals",
      hint: "The division cards come from Our Business; the mineral list comes from Minerals.",
      fields: [
        text("business.eyebrow", "Divisions: small label", "Our business"),
        text("business.title", "Divisions: heading", "Three complementary divisions"),
        text("minerals.eyebrow", "Minerals: small label", "What we trade"),
        text("minerals.title", "Minerals: heading", "Mineral portfolio"),
        text("minerals.button", "Minerals: button text", "View all minerals"),
      ],
    },
    {
      title: "Governance band",
      fields: [
        text("governance.eyebrow", "Small label", "Governance & responsible sourcing"),
        text("governance.title", "Heading", "OECD-guided sourcing"),
        area("governance.body", "Text", "We work to document mineral lots from point of origin through assaying, refining, and export."),
        text("governance.button", "Button text", "Explore our governance"),
      ],
    },
    {
      title: "Closing band",
      fields: [
        text("closing.eyebrow", "Small label", "Contact Bardahab"),
        text("closing.title", "Heading", "Start a conversation"),
        list(
          "closing.buttons",
          "Buttons",
          [
            { key: "label", label: "Button text" },
            { key: "href", label: "Link", type: "url" },
          ],
          [
            { label: "Sell gold", href: "/contact?area=gold-supply#inquiry" },
            { label: "Discuss offtake", href: "/contact?area=offtake#inquiry" },
            { label: "View operations", href: "/operations" },
          ],
        ),
      ],
    },
  ],

  about: [
    banner("About Bardahab", false),
    {
      title: "Pictures and labels",
      fields: [
        image("mission.photo", "Photo beside Mission and Vision"),
        text("values.eyebrow", "Small label above Core Values", "Our Principles"),
      ],
    },
    cta("Start a conversation", "Contact our team", "/contact"),
  ],

  "our-business": [
    banner("Three complementary divisions"),
    {
      title: "Shared labels",
      fields: [
        text("labels.division", "Division number label", "Division"),
        text("labels.explore", "Division button", "Explore division"),
        text("labels.detailEyebrow", "Division page: small label", "Our Business"),
        text("labels.related", "Division page: minerals heading", "Related minerals"),
        text("labels.others", "Division page: other divisions heading", "Other divisions"),
      ],
    },
    division("gold", "Gold Trading & Refining", "Talk to the Gold Supply desk", [
      text("gold.sellEyebrow", "“How to sell” small label", "Gold Supply"),
      text("gold.sellTitle", "“How to sell” heading", "How to sell gold", "The paragraph under it is the first text block of Operations."),
      steps("gold.sellSteps", "Selling steps", [
        "Get in touch with the trading desk.",
        "Ask about weighing, assay and source-of-origin documentation.",
        "Review the assay-based valuation with the trading desk.",
      ]),
      image("gold.sellPhoto", "Photo beside the selling steps"),
    ]),
    division("minerals", "Mineral Trading & Procurement", "Discuss mineral offtake"),
    division("mining-development", "Mining Development", "Discuss an investment partnership"),
    cta("Start a conversation", "Contact our team", "/contact"),
  ],

  minerals: [
    banner("Products & Specifications"),
    {
      title: "Mineral directory",
      hint: "The categories and their descriptions are on the Minerals screen.",
      fields: [
        text("directory.title", "Directory heading", "Mineral directory"),
        text("categories.title", "Categories heading", "Explore by category"),
        list(
          "directory.rows",
          "Minerals in the table",
          [
            { key: "name", label: "Mineral" },
            { key: "form", label: "Form supplied" },
            { key: "category", label: "Category ID", hint: "The ID shown on the Minerals screen." },
          ],
          (
            [
              ["precious-metals", "Gold", "Raw alluvial gold, hard-rock gold, doré and refined bullion"],
              ["precious-metals", "Silver Doré", "Smelted doré bars"],
              ["base-energy-transition-metals", "Copper Ore & Concentrates", "Oxide and sulfide ores and concentrates"],
              ["base-energy-transition-metals", "Lithium Pegmatite", "Lithium-bearing pegmatite ore"],
              ["base-energy-transition-metals", "Tin (Cassiterite)", "Tin ore or concentrate"],
              ["base-energy-transition-metals", "Coltan", "Ore or concentrate"],
              ["industrial-minerals", "Quartz", "Graded lumps or grains"],
              ["industrial-minerals", "Feldspar", "Graded lumps or milled feedstock"],
              ["industrial-minerals", "Gypsum", "Graded rock or crushed material"],
              ["industrial-minerals", "Heavy Mineral Sands", "Graded sands"],
              ["gemstones-specialty-minerals", "Emerald", "Rough stones"],
              ["gemstones-specialty-minerals", "Sapphire", "Rough stones"],
              ["gemstones-specialty-minerals", "Tourmaline", "Rough crystals"],
              ["gemstones-specialty-minerals", "Aquamarine", "Rough stones"],
              ["gemstones-specialty-minerals", "Opal", "Rough nodules or seam material"],
            ] as const
          ).map(([category, name, form]) => ({ name, form, category })),
        ),
      ],
    },
    cta("Discuss bullion or mineral offtake", "Contact Trading & Offtake", "/contact?area=offtake#inquiry"),
  ],

  operations: [
    banner("From procurement to exploration"),
    {
      title: "Activity photos",
      hint: "One photo for each text section below, in order.",
      fields: [image("photo.1", "First activity"), image("photo.2", "Second activity"), image("photo.3", "Third activity")],
    },
    {
      title: "Project development",
      hint: "Projects themselves are managed on the Projects screen.",
      fields: [
        text("pipeline.eyebrow", "Small label", "Project development"),
        area(
          "pipeline.intro",
          "Introduction",
          "As part of our long-term growth strategy, Bardahab Mining Corporation is actively expanding into upstream exploration. Current initiatives include:",
        ),
        text("pipeline.listTitle", "Project list heading", "Project list"),
      ],
    },
    cta("Explore an investment partnership", "Contact Exploration & JVs", "/contact?area=partnership#inquiry"),
  ],

  governance: [
    banner("Corporate Governance"),
    {
      title: "Page details",
      hint: "The big title is the page's search-engine title above.",
      fields: [
        text("nav.title", "Side menu label", "On this page"),
        steps("chain.steps", "Supply chain steps (shown under the “traceable” topic)", ["Origin", "Assaying", "Refining", "Export"]),
      ],
    },
    cta("Start a conversation", "Contact our team", "/contact"),
  ],

  contact: [
    banner("Contact Bardahab"),
    {
      title: "Desks",
      hint: "Desk names are under Header & footer. Email addresses are on the Settings screen.",
      fields: [
        text("desks.eyebrow", "Small label", "Direct to the right team"),
        text("desks.title", "Heading", "Desks"),
        text("desks.button", "Button text", "Write to this desk"),
        text("desks.generalTopics", "General desk: topics", "Company, media and other questions"),
        text("desks.tradingTopics", "Trading desk: topics", "Selling gold, bullion and mineral offtake"),
        text("desks.projectsTopics", "Projects desk: topics", "Investment and joint venture partnership"),
      ],
    },
    {
      title: "Office and next steps",
      fields: [
        text("office.title", "Office card heading", "Corporate Headquarters"),
        text("next.title", "Next steps heading", "What happens next"),
        steps("next.steps", "Next steps", [
          "Send the form, or write to a desk.",
          "You receive a reference number for your inquiry.",
          "We aim to reply within two business days.",
        ]),
      ],
    },
    {
      title: "Inquiry form",
      fields: [
        text("form.title", "Form heading", "Send an Inquiry"),
        area("form.notice", "Privacy warning", "Please do not send identity documents or bank details through this form."),
        text("form.thanksTitle", "Thank-you heading", "Thank you"),
        area("form.thanksBody", "Thank-you message (after the reference number)", "We aim to reply within two business days."),
      ],
    },
  ],

  privacy: [{ title: "Page banner", fields: [pageTitle] }],
  terms: [{ title: "Page banner", fields: [pageTitle] }],
};

/** Reads a page's saved values, falling back to the designed wording. */
export function pageText(page: string, content: PageContentValues | undefined) {
  const fields = new Map((PAGE_FIELDS[page] ?? []).flatMap((g) => g.fields).map((f) => [f.key, f]));
  const value = (key: string): FieldValue | undefined => content?.[key] ?? fields.get(key)?.default;
  return {
    text(key: string): string {
      const v = value(key);
      return typeof v === "string" ? v : "";
    },
    list(key: string): ListRow[] {
      const v = value(key);
      return Array.isArray(v) ? v : [];
    },
    /** Undefined until someone chooses a picture. */
    image(key: string): ImageValue | undefined {
      const v = value(key);
      return v && typeof v === "object" && !Array.isArray(v) && v.url ? v : undefined;
    },
  };
}
export type PageText = ReturnType<typeof pageText>;
