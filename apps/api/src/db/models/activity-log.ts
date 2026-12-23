import { Schema, Types, model } from "mongoose";

export interface ActivityLogDoc {
  userId: Types.ObjectId | string | null;
  userEmail: string;
  action: string;
  target: string | null;
  at: Date;
}

const activityLogSchema = new Schema<ActivityLogDoc>({
  userId: { type: Schema.Types.ObjectId, ref: "User", default: null },
  userEmail: { type: String, required: true },
  action: { type: String, required: true },
  target: { type: String, default: null },
  at: { type: Date, required: true, default: () => new Date() },
});

activityLogSchema.index({ at: -1 });
activityLogSchema.index({ userId: 1, at: -1 });
// USR-07: keep the log for 12 months.
activityLogSchema.index({ at: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 365 });

export const ActivityLog = model<ActivityLogDoc>("ActivityLog", activityLogSchema, "activityLog");

export async function recordActivity(entry: {
  userId?: string | null;
  userEmail: string;
  action: string;
  target?: string | null;
}): Promise<void> {
  await ActivityLog.create({
    userId: entry.userId ?? null,
    userEmail: entry.userEmail,
    action: entry.action,
    target: entry.target ?? null,
  });
}
