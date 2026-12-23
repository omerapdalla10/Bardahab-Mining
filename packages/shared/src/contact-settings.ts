import { z } from "zod";

/**
 * Stored once in admin settings; the footer and Contact Us page both read it (NAV-05).
 * An empty address or phone hides its line, so placeholder text never reaches the
 * live site (CON-06) — do not render "[Insert ...]" fallbacks.
 */
export const contactSettingsSchema = z.object({
  companyName: z.string(),
  streetAddress: z.string().nullable(),
  city: z.string(),
  phone: z.string().nullable(),
  hours: z.string(),
  mapUrl: z.string().nullable(),
  desks: z.object({
    general: z.string().email(),
    trading: z.string().email(),
    projects: z.string().email(),
  }),
  routing: z.object({
    "gold-supply": z.literal("trading"),
    offtake: z.literal("trading"),
    partnership: z.literal("projects"),
    general: z.literal("general"),
  }),
});
export type ContactSettings = z.infer<typeof contactSettingsSchema>;
