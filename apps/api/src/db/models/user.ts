import { Schema, model, type HydratedDocument } from "mongoose";
import { STAFF_ROLES, type StaffRole } from "@bardahab/shared";

export type { StaffRole };

export interface UserDoc {
  name: string;
  email: string;
  role: StaffRole;
  passwordHash: string;
  totpSecretEncrypted: string | null;
  recoveryCodeHashes: string[];
  failedAttempts: number;
  lockedUntil: Date | null;
  active: boolean;
  lastSignInAt: Date | null;
  createdAt: Date;
}

const userSchema = new Schema<UserDoc>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  role: { type: String, enum: STAFF_ROLES, required: true },
  passwordHash: { type: String, required: true },
  totpSecretEncrypted: { type: String, default: null },
  recoveryCodeHashes: { type: [String], default: [] },
  failedAttempts: { type: Number, required: true, default: 0 },
  lockedUntil: { type: Date, default: null },
  active: { type: Boolean, required: true, default: true },
  lastSignInAt: { type: Date, default: null },
  createdAt: { type: Date, required: true, default: () => new Date() },
});

export const User = model<UserDoc>("User", userSchema, "users");
export type UserHydrated = HydratedDocument<UserDoc>;
