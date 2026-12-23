import { z } from "zod";
import { AREAS_OF_INTEREST } from "./constants.js";

/**
 * Shared between the browser and the API (TEC-04, API-04) so the same rules
 * apply client-side and server-side — the server check decides (INQ-02).
 * .strict() rejects unknown fields (and so any MongoDB operator keys).
 */
const inquiryObjectSchema = z
  .object({
    submissionId: z.string().uuid(),
    fullName: z.string().trim().min(2).max(100),
    company: z.string().trim().max(150).optional().or(z.literal("")),
    email: z.string().trim().email().max(254).optional().or(z.literal("")),
    phone: z
      .string()
      .trim()
      .regex(/^[+\d][\d\s-]{6,20}$/)
      .optional()
      .or(z.literal("")),
    area: z.enum(AREAS_OF_INTEREST),
    message: z.string().trim().min(10).max(3000),
    consent: z.literal(true),
    spamToken: z.string().optional(),
    // Spam defenses (INQ-10): a hidden trap field a human never fills, and the
    // time (ms epoch) the form was rendered, to measure a minimum fill time.
    // Any non-empty value is accepted here — it's classified as spam
    // downstream (checkSpam), not rejected, so a bot's submission is still
    // saved for staff review instead of surfacing a validation error.
    website: z.string().max(200).optional().default(""),
    startedAt: z.number().int().positive(),
  })
  .strict();

export const inquirySchema = inquiryObjectSchema.refine(
  (data) => Boolean(data.email) || Boolean(data.phone),
  {
    message: "Enter an email address or a phone number.",
    path: ["contact"],
  },
);

export type InquiryInput = z.infer<typeof inquirySchema>;
