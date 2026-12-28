import { z } from "zod";
import { AREAS_OF_INTEREST } from "./constants.js";
import { pageSectionSchema } from "./sections.js";
import { pageContentValuesSchema } from "./page-fields.js";

export const updatePageDraftSchema = z.object({
  seoTitle: z.string().trim().min(1).max(200),
  seoDescription: z.string().trim().min(1).max(300),
  socialImage: z.union([z.string().regex(/^https?:\/\//).max(500), z.literal("")]).optional(),
  sections: z.array(pageSectionSchema),
  content: pageContentValuesSchema.optional(),
});

export const commodityContentSchema = z.object({
  category: z.string().trim().min(1).max(100),
  specifications: z.string().trim().min(1).max(1000),
});

export const createCommoditySchema = commodityContentSchema.extend({
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/),
});

export const reorderCommoditiesSchema = z.object({
  order: z.array(z.string()),
});

export const projectContentSchema = z.object({
  title: z.string().trim().min(1).max(200),
  status: z.string().trim().min(1).max(100),
  summary: z.string().trim().min(1).max(1000),
  mediaId: z.string().nullable().optional(),
  date: z.string().trim().min(1),
});

export const updateMediaSchema = z.object({
  altText: z.string().trim().max(300).optional(),
  title: z.string().trim().max(200).optional(),
});

export const updateSettingsSchema = z.object({
  companyName: z.string().trim().min(1).optional(),
  streetAddress: z.string().trim().nullable().optional(),
  city: z.string().trim().min(1).optional(),
  phone: z.string().trim().nullable().optional(),
  hours: z.string().trim().min(1).optional(),
  mapUrl: z.string().trim().nullable().optional(),
  desks: z
    .object({
      general: z.string().email(),
      trading: z.string().email(),
      projects: z.string().email(),
    })
    .partial()
    .optional(),
  routing: z.partialRecord(z.enum(AREAS_OF_INTEREST), z.enum(["general", "trading", "projects"])).optional(),
  submissionLimitPerHour: z.number().int().min(1).max(1000).optional(),
});
