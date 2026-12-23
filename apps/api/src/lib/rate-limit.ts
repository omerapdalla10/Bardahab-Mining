import { createHmac } from "node:crypto";
import { RateLimit } from "../db/models/rate-limit.js";

const WINDOW_MS = 60 * 60 * 1000;

/**
 * INQ-11: counted against a keyed hash that expires after an hour — the
 * address itself is never stored.
 */
function hashKey(remoteIp: string): string {
  const secret = process.env.RATE_LIMIT_SECRET ?? "dev-only-secret-change-me";
  return `inquiry:${createHmac("sha256", secret).update(remoteIp).digest("hex")}`;
}

export async function checkAndIncrementRateLimit(
  remoteIp: string,
  limit: number,
): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  const key = hashKey(remoteIp);
  const now = new Date();
  const freshExpiry = new Date(now.getTime() + WINDOW_MS);

  // Single atomic op: if the window already expired (or this is a new key),
  // reset to 1; otherwise increment. Avoids a race between a separate
  // read-then-write and the TTL index's periodic cleanup.
  const doc = await RateLimit.findOneAndUpdate(
    { _id: key },
    [
      {
        $set: {
          count: {
            $cond: [{ $gt: ["$expiresAt", now] }, { $add: ["$count", 1] }, 1],
          },
          expiresAt: {
            $cond: [{ $gt: ["$expiresAt", now] }, "$expiresAt", freshExpiry],
          },
        },
      },
    ],
    { upsert: true, returnDocument: "after", updatePipeline: true },
  ).lean();

  const retryAfterSeconds = Math.max(
    0,
    Math.ceil((new Date(doc!.expiresAt).getTime() - now.getTime()) / 1000),
  );

  return { allowed: doc!.count <= limit, retryAfterSeconds };
}
