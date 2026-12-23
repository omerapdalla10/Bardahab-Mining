import { z } from "zod";

export const STAFF_ROLES = ["editor", "inquiry_handler", "administrator"] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

export const ROLE_LABELS: Record<StaffRole, string> = {
  editor: "Editor",
  inquiry_handler: "Inquiry Handler",
  administrator: "Administrator",
};

// USR-03: at least 12 characters.
export const passwordSchema = z.string().min(12).max(200);

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export const totpCodeSchema = z.object({
  challengeToken: z.string(),
  code: z.string().regex(/^\d{6}$/),
});

export const totpSetupConfirmSchema = z.object({
  setupToken: z.string(),
  code: z.string().regex(/^\d{6}$/),
});

export const inviteAcceptSchema = z.object({
  inviteToken: z.string(),
  password: passwordSchema,
});

export const passwordResetRequestSchema = z.object({
  email: z.string().trim().email(),
});

export const passwordResetConfirmSchema = z.object({
  resetToken: z.string(),
  password: passwordSchema,
});
