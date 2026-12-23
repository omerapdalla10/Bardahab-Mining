import type { InquiryInput } from "@bardahab/shared";
import { Inquiry } from "../../db/models/inquiry.js";
import { getSettings } from "../../db/models/settings.js";
import { checkSpam } from "../../lib/spam-check.js";
import { generateReference } from "../../lib/reference.js";

const POLICY_VERSION = 1;
const REPLY_WITHIN_BUSINESS_DAYS = 2;

export async function submitInquiry(
  input: InquiryInput,
  remoteIp: string | undefined,
): Promise<{ reference: string; replyWithinBusinessDays: number }> {
  // INQ-13: a repeat (double-click, or a retried request after a dropped
  // connection) returns the first reference and sends nothing again.
  const existing = await Inquiry.findOne({ submissionId: input.submissionId }).lean();
  if (existing) {
    return { reference: existing.reference, replyWithinBusinessDays: REPLY_WITHIN_BUSINESS_DAYS };
  }

  const settings = await getSettings();
  const receivedAt = new Date();

  const spamCheck = await checkSpam({
    website: input.website ?? "",
    startedAt: input.startedAt,
    spamToken: input.spamToken,
    remoteIp,
  });
  const isSpam = spamCheck === "failed";

  const reference = await generateReference(receivedAt);
  const deskKey = settings.routing[input.area];
  const deskEmail = settings.desks[deskKey];

  const emailJobs = isSpam
    ? []
    : [
        {
          type: "desk" as const,
          to: deskEmail,
          state: "pending" as const,
          attempts: 0,
          nextAttemptAt: receivedAt,
        },
        ...(input.email
          ? [
              {
                type: "acknowledgement" as const,
                to: input.email,
                state: "pending" as const,
                attempts: 0,
                nextAttemptAt: receivedAt,
              },
            ]
          : []),
      ];

  try {
    await Inquiry.create({
      reference,
      submissionId: input.submissionId,
      receivedAt,
      fullName: input.fullName,
      company: input.company || null,
      email: input.email || null,
      phone: input.phone || null,
      area: input.area,
      message: input.message,
      consent: { at: receivedAt, policyVersion: POLICY_VERSION },
      spamCheck,
      status: isSpam ? "Spam" : "New",
      assignedTo: null,
      notes: [],
      emailJobs,
      closedAt: null,
      anonymized: false,
    });
  } catch (err) {
    // A duplicate submissionId lost the race with a concurrent request —
    // the other request's save stands; treat this like any other repeat.
    if (isDuplicateKeyError(err)) {
      const raced = await Inquiry.findOne({ submissionId: input.submissionId }).lean();
      if (raced) {
        return { reference: raced.reference, replyWithinBusinessDays: REPLY_WITHIN_BUSINESS_DAYS };
      }
    }
    throw err;
  }

  return { reference, replyWithinBusinessDays: REPLY_WITHIN_BUSINESS_DAYS };
}

function isDuplicateKeyError(err: unknown): boolean {
  return typeof err === "object" && err !== null && (err as { code?: number }).code === 11000;
}
