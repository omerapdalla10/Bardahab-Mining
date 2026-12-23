import { beforeEach, describe, expect, it } from "vitest";
import { Inquiry } from "../../src/db/models/inquiry.js";
import { countStaleOpenInquiries, runRetention } from "../../src/jobs/retention.js";

function daysAgo(days: number): Date {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

async function makeInquiry(overrides: Partial<Parameters<typeof Inquiry.create>[0]> = {}) {
  return Inquiry.create({
    reference: `BMC-TEST-${Math.random().toString(36).slice(2)}`,
    submissionId: crypto.randomUUID(),
    receivedAt: daysAgo(1),
    fullName: "Test Person",
    company: null,
    email: "person@example.com",
    phone: null,
    area: "general",
    message: "Original message content.",
    consent: { at: new Date(), policyVersion: 1 },
    spamCheck: "not_checked",
    status: "New",
    assignedTo: null,
    notes: [],
    emailJobs: [],
    closedAt: null,
    anonymized: false,
    ...overrides,
  });
}

describe("runRetention (DAT-01, DAT-02)", () => {
  beforeEach(async () => {
    await Inquiry.deleteMany({ reference: /^BMC-TEST-/ });
  });

  it("anonymizes a closed inquiry past the 24-month window", async () => {
    const inquiry = await makeInquiry({ status: "Closed", closedAt: daysAgo(731) });
    await runRetention();
    const updated = await Inquiry.findById(inquiry._id);
    expect(updated!.anonymized).toBe(true);
    expect(updated!.fullName).toBe("[removed]");
    expect(updated!.email).toBeNull();
    expect(updated!.message).toBe("[removed]");
    // The reference and area survive — needed for yearly counts.
    expect(updated!.reference).toBe(inquiry.reference);
    expect(updated!.area).toBe("general");
  });

  it("leaves a recently closed inquiry untouched", async () => {
    const inquiry = await makeInquiry({ status: "Closed", closedAt: daysAgo(10) });
    await runRetention();
    const updated = await Inquiry.findById(inquiry._id);
    expect(updated!.anonymized).toBe(false);
    expect(updated!.email).toBe("person@example.com");
  });

  it("deletes spam older than 30 days", async () => {
    const inquiry = await makeInquiry({ status: "Spam", receivedAt: daysAgo(31) });
    await runRetention();
    const updated = await Inquiry.findById(inquiry._id);
    expect(updated).toBeNull();
  });

  it("keeps recent spam (still within the 30-day window)", async () => {
    const inquiry = await makeInquiry({ status: "Spam", receivedAt: daysAgo(5) });
    await runRetention();
    const updated = await Inquiry.findById(inquiry._id);
    expect(updated).not.toBeNull();
  });

  it("never touches an inquiry that is still open, however old", async () => {
    const inquiry = await makeInquiry({ status: "New", receivedAt: daysAgo(1000) });
    await runRetention();
    const updated = await Inquiry.findById(inquiry._id);
    expect(updated!.anonymized).toBe(false);
  });
});

describe("countStaleOpenInquiries", () => {
  beforeEach(async () => {
    await Inquiry.deleteMany({ reference: /^BMC-TEST-/ });
  });

  it("counts open inquiries older than 90 days", async () => {
    await makeInquiry({ status: "New", receivedAt: daysAgo(91) });
    await makeInquiry({ status: "In Progress", receivedAt: daysAgo(100) });
    await makeInquiry({ status: "New", receivedAt: daysAgo(5) });
    await makeInquiry({ status: "Closed", receivedAt: daysAgo(200), closedAt: daysAgo(1) });

    const count = await countStaleOpenInquiries();
    expect(count).toBe(2);
  });
});
