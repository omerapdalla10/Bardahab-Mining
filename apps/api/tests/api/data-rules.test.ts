import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../../src/app.js";
import { applyInquiryValidation } from "../../src/db/inquiry-validation.js";
import { Inquiry } from "../../src/db/models/inquiry.js";
import { runRetention } from "../../src/jobs/retention.js";
import { loginAsNewUser } from "../helpers/login.js";
import { makeUser } from "../helpers/make-user.js";

function record(tag: string, overrides: Record<string, unknown> = {}) {
  const now = new Date();
  return {
    reference: `BMC-TEST-${tag}`,
    submissionId: tag,
    receivedAt: now,
    fullName: "A Person",
    email: `${tag}@example.com`,
    phone: null,
    area: "general",
    message: "Hello there, this is a test.",
    consent: { at: now, policyVersion: 1 },
    spamCheck: "passed",
    status: "New",
    notes: [{ text: "Called A Person", author: "staff@example.com", at: now }],
    emailJobs: [{ type: "acknowledgement", to: `${tag}@example.com`, state: "sent", attempts: 1, nextAttemptAt: now }],
    anonymized: false,
    ...overrides,
  };
}

describe("MongoDB validation rules (DAT-05)", () => {
  it("rejects records that skip the application checks", async () => {
    await applyInquiryValidation();
    const bad = [record("no-contact", { email: null }), record("no-name", { fullName: "" }), record("bad-area", { area: "x" })];
    for (const doc of bad) {
      await expect(Inquiry.collection.insertOne(doc)).rejects.toThrow(/validation/i);
    }
  });
});

describe("removing personal data (DAT-01, DAT-03)", () => {
  async function expectNoPersonalData(submissionId: string, email: string) {
    const stored = await Inquiry.collection.findOne({ submissionId });
    expect(stored?.anonymized).toBe(true);
    expect(JSON.stringify(stored)).not.toContain(email);
    expect(JSON.stringify(stored)).not.toContain("A Person");
  }

  it("leaves no copy after an administrator deletes a person", async () => {
    await applyInquiryValidation();
    await Inquiry.collection.insertOne(record("erase-me"));
    const admin = await makeUser("administrator");
    const agent = await loginAsNewUser(createApp(), admin.email);
    const res = await agent.delete("/api/admin/people?email=erase-me@example.com").set("Origin", "http://localhost:3000");
    expect(res.status).toBe(200);
    await expectNoPersonalData("erase-me", "erase-me@example.com");
  });

  it("leaves no copy after the retention job", async () => {
    await Inquiry.collection.insertOne(record("old-one", { status: "Closed", closedAt: new Date("2020-01-01") }));
    await runRetention();
    await expectNoPersonalData("old-one", "old-one@example.com");
  });
});
