import { Schema, Types, model } from "mongoose";

export type SessionType = "session" | "mfa_pending" | "totp_setup" | "reset" | "invite";

export interface SessionDoc {
  tokenHash: string;
  type: SessionType;
  userId: Types.ObjectId | string;
  // Carries short-lived data tied to the token — e.g. a pending TOTP secret
  // during setup, or an invited user's intended name/role.
  payload?: Record<string, unknown>;
  lastSeenAt: Date;
  expiresAt: Date;
}

const sessionSchema = new Schema<SessionDoc>({
  tokenHash: { type: String, required: true, unique: true },
  type: { type: String, enum: ["session", "mfa_pending", "totp_setup", "reset", "invite"], required: true },
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  payload: { type: Schema.Types.Mixed, default: undefined },
  lastSeenAt: { type: Date, required: true, default: () => new Date() },
  expiresAt: { type: Date, required: true },
});

// Expire automatically (design doc §5).
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const Session = model<SessionDoc>("Session", sessionSchema, "sessions");
