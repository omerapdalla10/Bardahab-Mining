import { Inquiry } from "../db/models/inquiry.js";

const DAY_MS = 24 * 60 * 60 * 1000;
const CLOSED_RETENTION_MS = 730 * DAY_MS; // ~24 months (DAT-01)
const SPAM_RETENTION_MS = 30 * DAY_MS; // DAT-02
const OPEN_REMINDER_MS = 90 * DAY_MS;

export interface RetentionResult {
  anonymized: number;
  spamDeleted: number;
}

/**
 * DAT-01: inquiries are deleted or made anonymous 24 months after closing.
 * DAT-02: suspected spam is deleted after 30 days.
 * Keeps the reference, area and dates so yearly counts still work
 * (design doc §5 "Rules that protect the data").
 */
export async function runRetention(now = new Date()): Promise<RetentionResult> {
  const closedCutoff = new Date(now.getTime() - CLOSED_RETENTION_MS);
  const anonymizeResult = await Inquiry.updateMany(
    { status: "Closed", closedAt: { $lte: closedCutoff }, anonymized: false },
    {
      $set: {
        fullName: "[removed]",
        company: null,
        email: null,
        phone: null,
        message: "[removed]",
        notes: [],
        emailJobs: [], // holds the visitor's address
        anonymized: true,
      },
    },
  );

  const spamCutoff = new Date(now.getTime() - SPAM_RETENTION_MS);
  const spamDeleteResult = await Inquiry.deleteMany({
    status: "Spam",
    receivedAt: { $lte: spamCutoff },
  });

  return {
    anonymized: anonymizeResult.modifiedCount,
    spamDeleted: spamDeleteResult.deletedCount,
  };
}

/** Risk mitigation (design doc §8): retention only starts once an inquiry is
 * closed, so a forgotten inquiry can sit open indefinitely — this flags it. */
export async function countStaleOpenInquiries(now = new Date()): Promise<number> {
  const cutoff = new Date(now.getTime() - OPEN_REMINDER_MS);
  return Inquiry.countDocuments({
    status: { $in: ["New", "In Progress"] },
    receivedAt: { $lte: cutoff },
  });
}

const DAILY_MS = 24 * 60 * 60 * 1000;
let timer: ReturnType<typeof setInterval> | null = null;

export function startRetentionJob(): void {
  if (timer) return;
  timer = setInterval(() => {
    // Guarded the same way as the email-retry tick — a transient DB hiccup
    // must never crash the process via an unhandled rejection here.
    runRetention()
      .then((result) => {
        if (result.anonymized || result.spamDeleted) {
          console.log(`[retention] anonymized=${result.anonymized} spamDeleted=${result.spamDeleted}`);
        }
      })
      .catch((err) => console.error("[retention] run failed:", err));

    countStaleOpenInquiries()
      .then((count) => {
        if (count > 0) {
          console.warn(`[retention] ${count} inquiry(ies) have been open for more than 90 days`);
        }
      })
      .catch((err) => console.error("[retention] stale-open check failed:", err));
  }, DAILY_MS);
  timer.unref();
}

export function stopRetentionJob(): void {
  if (timer) clearInterval(timer);
  timer = null;
}
