import { z } from "zod";
import { AREAS_OF_INTEREST } from "./constants.js";
import { STAFF_ROLES } from "./auth.js";

export const INQUIRY_STATUSES = ["New", "In Progress", "Closed", "Spam"] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export const inviteUserSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  role: z.enum(STAFF_ROLES),
});

export const updateUserSchema = z.object({
  role: z.enum(STAFF_ROLES).optional(),
  active: z.boolean().optional(),
});

export const updateInquirySchema = z.object({
  status: z.enum(INQUIRY_STATUSES).optional(),
  assignedTo: z.string().nullable().optional(),
});

export const addInquiryNoteSchema = z.object({
  text: z.string().trim().min(1).max(2000),
});

export const inquiryListQuerySchema = z.object({
  status: z.enum(INQUIRY_STATUSES).optional(),
  area: z.enum(AREAS_OF_INTEREST).optional(),
  search: z.string().trim().max(200).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(25),
});

export const findPersonSchema = z.object({
  email: z.string().trim().email().optional(),
  phone: z.string().trim().min(3).optional(),
});
