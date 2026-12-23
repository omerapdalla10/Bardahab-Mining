import { Inquiry } from "../db/models/inquiry.js";
import { getEmailProvider } from "../lib/email.js";

const TICK_MS = 15_000;
const MAX_CLAIMS_PER_TICK = 5;
const GIVE_UP_AFTER_MS = 24 * 60 * 60 * 1000;

/** Design doc §4 "Retry": at once, then 30s, 1m, 5m, 15m, 60m, then hourly. */
const RETRY_DELAYS_MS = [30_000, 60_000, 5 * 60_000, 15 * 60_000, 60 * 60_000];
const HOURLY_MS = 60 * 60_000;

function delayForAttempt(attempts: number): number {
  return RETRY_DELAYS_MS[attempts - 1] ?? HOURLY_MS;
}

async function claimOneDueInquiry() {
  const now = new Date();
  return Inquiry.findOneAndUpdate(
    { emailJobs: { $elemMatch: { state: "pending", nextAttemptAt: { $lte: now } } } },
    { $set: { "emailJobs.$[job].state": "sending" } },
    {
      arrayFilters: [{ "job.state": "pending", "job.nextAttemptAt": { $lte: now } }],
      returnDocument: "after",
    },
  );
}

async function processClaimedInquiry(doc: Awaited<ReturnType<typeof claimOneDueInquiry>>) {
  if (!doc) return;
  const provider = getEmailProvider();
  const subject = `[${doc.reference}] ${doc.area}`;

  for (const job of doc.emailJobs) {
    if (job.state !== "sending") continue;

    const text =
      job.type === "desk"
        ? `New inquiry ${doc.reference}\nArea: ${doc.area}\nFrom: ${doc.fullName}${doc.company ? ` (${doc.company})` : ""}\nContact: ${doc.email ?? ""} ${doc.phone ?? ""}\n\n${doc.message}`
        : `Thank you for contacting Bardahab Mining Corporation. Your reference is ${doc.reference}. We aim to reply within two business days.`;

    try {
      await provider.send({
        to: job.to,
        subject,
        text,
        replyTo: job.type === "desk" ? (doc.email ?? undefined) : undefined,
      });
      job.state = "sent";
    } catch (err) {
      job.attempts += 1;
      job.lastError = err instanceof Error ? err.message : "send failed";

      const elapsedSinceReceived = Date.now() - doc.receivedAt.getTime();
      if (elapsedSinceReceived > GIVE_UP_AFTER_MS) {
        job.state = "failed";
      } else {
        job.state = "pending";
        job.nextAttemptAt = new Date(Date.now() + delayForAttempt(job.attempts));
      }
    }
  }

  await doc.save();
}

let timer: ReturnType<typeof setInterval> | null = null;

export function startEmailRetryJob(): void {
  if (timer) return;
  timer = setInterval(() => {
    void runTick();
  }, TICK_MS);
  timer.unref();
}

export function stopEmailRetryJob(): void {
  if (timer) clearInterval(timer);
  timer = null;
}

async function runTick(): Promise<void> {
  // The whole tick is guarded, not just processClaimedInquiry — a transient
  // DB hiccup (e.g. still connecting at startup) must never crash the
  // process via an unhandled rejection from a bare setInterval callback.
  try {
    for (let i = 0; i < MAX_CLAIMS_PER_TICK; i++) {
      const doc = await claimOneDueInquiry();
      if (!doc) break;
      try {
        await processClaimedInquiry(doc);
      } catch (err) {
        console.error("[email-retry] failed to process claimed inquiry:", err);
      }
    }
  } catch (err) {
    console.error("[email-retry] tick failed:", err);
  }
}
