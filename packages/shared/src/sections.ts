import { z } from "zod";
import { pageContentValuesSchema } from "./page-fields.js";

/**
 * Rich text is structured JSON — paragraphs, headings, lists, bold, italic, links only.
 * Never raw HTML, so editors cannot break layout or inject scripts (design doc §3).
 */
export const richTextNodeSchema = z.object({
  type: z.enum(["paragraph", "heading", "list", "link"]),
  level: z.number().int().min(2).max(4).optional(),
  items: z.array(z.string()).optional(),
  text: z.string().optional(),
  href: z.string().optional(),
});
export type RichTextNode = z.infer<typeof richTextNodeSchema>;

export const linkSchema = z.object({
  label: z.string(),
  href: z.string(),
});
export type Link = z.infer<typeof linkSchema>;

export const heroSectionSchema = z.object({
  type: z.literal("hero"),
  headline: z.string(),
  intro: z.string(),
  primaryCta: linkSchema,
  secondaryCta: linkSchema,
});

export const pillarSchema = z.object({
  title: z.string(),
  body: z.string(),
  link: linkSchema.optional(),
});
export const pillarsSectionSchema = z.object({
  type: z.literal("pillars"),
  pillars: z.array(pillarSchema),
});

export const richTextSectionSchema = z.object({
  type: z.literal("richText"),
  heading: z.string().optional(),
  body: z.array(richTextNodeSchema),
});

export const twoColumnSectionSchema = z.object({
  type: z.literal("twoColumn"),
  left: z.object({ heading: z.string(), body: z.string() }),
  right: z.object({ heading: z.string(), body: z.string() }),
});

export const valueItemSchema = z.object({
  title: z.string(),
  body: z.string(),
});
export const valueListSectionSchema = z.object({
  type: z.literal("valueList"),
  heading: z.string().optional(),
  values: z.array(valueItemSchema),
});

export const divisionSchema = z.object({
  slug: z.string(),
  title: z.string(),
  body: z.string(),
  note: z.string().optional(),
  inquiryArea: z.enum(["gold-supply", "offtake", "partnership"]),
});
export const divisionSectionSchema = z.object({
  type: z.literal("division"),
  divisions: z.array(divisionSchema),
});

export const commoditySchema = z.object({
  slug: z.string(),
  category: z.string(),
  specifications: z.string(),
  order: z.number().int(),
  visible: z.boolean(),
});
export const commodityListSectionSchema = z.object({
  type: z.literal("commodityList"),
  heading: z.string().optional(),
  intro: z.string().optional(),
  commodities: z.array(commoditySchema),
});

export const initiativeSchema = z.object({
  title: z.string(),
  body: z.string(),
});
export const initiativeListSectionSchema = z.object({
  type: z.literal("initiativeList"),
  heading: z.string(),
  label: z.string(),
  initiatives: z.array(initiativeSchema),
});

export const projectSchema = z.object({
  title: z.string(),
  status: z.string(),
  summary: z.string(),
  date: z.string(),
  mediaUrl: z.string().optional(),
  mediaAlt: z.string().optional(),
});
export const projectListSectionSchema = z.object({
  type: z.literal("projectList"),
  heading: z.string().optional(),
  projects: z.array(projectSchema),
});

export const documentSchema = z.object({
  title: z.string(),
  date: z.string(),
  fileSizeLabel: z.string(),
  href: z.string(),
});
export const documentListSectionSchema = z.object({
  type: z.literal("documentList"),
  heading: z.string().optional(),
  documents: z.array(documentSchema),
});

export const contactPanelSectionSchema = z.object({
  type: z.literal("contactPanel"),
});

export const inquiryFormSectionSchema = z.object({
  type: z.literal("inquiryForm"),
});

export const teamMemberSchema = z.object({
  name: z.string(),
  role: z.string(),
  photoUrl: z.string().optional(),
});
export const teamSectionSchema = z.object({
  type: z.literal("team"),
  heading: z.string().optional(),
  members: z.array(teamMemberSchema),
});

export const pageSectionSchema = z.discriminatedUnion("type", [
  heroSectionSchema,
  pillarsSectionSchema,
  richTextSectionSchema,
  twoColumnSectionSchema,
  valueListSectionSchema,
  divisionSectionSchema,
  commodityListSectionSchema,
  initiativeListSectionSchema,
  projectListSectionSchema,
  documentListSectionSchema,
  contactPanelSectionSchema,
  inquiryFormSectionSchema,
  teamSectionSchema,
]);
export type PageSection = z.infer<typeof pageSectionSchema>;

export const pageSchema = z.object({
  slug: z.string(),
  menuLabel: z.string(),
  seoTitle: z.string(),
  seoDescription: z.string(),
  socialImage: z.string().optional(),
  content: pageContentValuesSchema.optional(),
  sections: z.array(pageSectionSchema),
});
export type Page = z.infer<typeof pageSchema>;
