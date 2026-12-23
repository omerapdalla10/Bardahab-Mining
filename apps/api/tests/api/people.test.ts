import request from "supertest";
import { beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../../src/app.js";
import { Inquiry } from "../../src/db/models/inquiry.js";
import { makeUser } from "../helpers/make-user.js";
import { loginAsNewUser } from "../helpers/login.js";

const app = createApp();
const ORIGIN = "http://localhost:3000";
const TEST_EMAIL = "privacy-test-person@example.com";

describe("Personal data requests (DAT-03)", () => {
  let agent: Awaited<ReturnType<typeof loginAsNewUser>>;

  beforeAll(async () => {
    const admin = await makeUser("administrator");
    agent = await loginAsNewUser(app, admin.email);

    await Inquiry.create({
      reference: `BMC-TEST-${Date.now()}`,
      submissionId: crypto.randomUUID(),
      receivedAt: new Date(),
      fullName: "Privacy Test Person",
      company: null,
      email: TEST_EMAIL,
      phone: null,
      area: "general",
      message: "please find and delete my data",
      consent: { at: new Date(), policyVersion: 1 },
      spamCheck: "not_checked",
      status: "New",
      assignedTo: null,
      notes: [],
      emailJobs: [],
      closedAt: null,
      anonymized: false,
    });
  });

  it("finds the person's inquiries by email", async () => {
    const res = await agent.get(`/api/admin/people?email=${TEST_EMAIL}`);
    expect(res.status).toBe(200);
    expect(res.body.inquiries.length).toBeGreaterThan(0);
    expect(res.body.inquiries[0].email).toBe(TEST_EMAIL);
  });

  it("exports the person's data as CSV", async () => {
    const res = await agent.get(`/api/admin/people/export?email=${TEST_EMAIL}`);
    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toContain("text/csv");
    expect(res.text).toContain(TEST_EMAIL);
  });

  it("anonymizes the person's data on delete, and it no longer turns up in a search", async () => {
    const deleteRes = await agent.delete(`/api/admin/people?email=${TEST_EMAIL}`).set("Origin", ORIGIN);
    expect(deleteRes.status).toBe(200);
    expect(deleteRes.body.matched).toBeGreaterThan(0);

    const searchAfter = await agent.get(`/api/admin/people?email=${TEST_EMAIL}`);
    expect(searchAfter.body.inquiries.length).toBe(0);
  });
});

describe("MongoDB-level validation (DAT-05)", () => {
  it("rejects an inquiry document with neither email nor phone, even bypassing the API", async () => {
    await expect(
      Inquiry.create({
        reference: `BMC-TEST-${Date.now()}`,
        submissionId: crypto.randomUUID(),
        receivedAt: new Date(),
        fullName: "No Contact",
        company: null,
        email: null,
        phone: null,
        area: "general",
        message: "this should be rejected",
        consent: { at: new Date(), policyVersion: 1 },
        spamCheck: "not_checked",
        status: "New",
        assignedTo: null,
        notes: [],
        emailJobs: [],
        closedAt: null,
        anonymized: false,
      }),
    ).rejects.toThrow();
  });
});
