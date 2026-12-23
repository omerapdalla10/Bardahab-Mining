import { Schema, model } from "mongoose";

interface RateLimitDoc {
  _id: string;
  count: number;
  expiresAt: Date;
}

const rateLimitSchema = new Schema<RateLimitDoc>({
  _id: { type: String, required: true },
  count: { type: Number, required: true, default: 0 },
  expiresAt: { type: Date, required: true },
});

// Automatic removal after an hour (design doc §5).
rateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const RateLimit = model<RateLimitDoc>("RateLimit", rateLimitSchema, "rateLimits");
