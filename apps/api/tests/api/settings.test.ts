import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../../src/app.js";
import { Settings } from "../../src/db/models/settings.js";
import { RateLimit } from "../../src/db/models/rate-limit.js";
import { makeUser } from "../helpers/make-user.js";
import { loginAsNewUser } from "../helpers/login.js";

const app = createApp();
const ORIGIN = "http://localhost:3000";

describe("PATCH /api/admin/settings (CMS-08)", () => {
  it("doesn't corrupt routing/desks when it's the very first settings write on a fresh database", async () => {
    // Simulates a brand-new deployment where nothing has called
    // getSettings() yet — this previously upserted a document missing
    // routing/desks, which crashed every public inquiry submission.
    await Settings.deleteMany({});
    // Other test files in this run submit real inquiries against the same
    // source IP — clear their rate-limit counters so they don't incidentally
    // block the one check below (INQ-11 itself is tested separately).
    await RateLimit.deleteMany({});

    const admin = await makeUser("administrator");
    const agent = await loginAsNewUser(app, admin.email);

    const patchRes = await agent
      .patch("/api/admin/settings")
      .set("Origin", ORIGIN)
      .send({ companyName: "Bardahab Mining Corporation" });

    expect(patchRes.status).toBe(200);
    expect(patchRes.body.settings.routing).toBeDefined();
    expect(patchRes.body.settings.desks.trading).toBeDefined();

    const inquiryRes = await request(app)
      .post("/api/inquiries")
      .send({
        submissionId: crypto.randomUUID(),
        startedAt: Date.now() - 5000,
        website: "",
        fullName: "Test Supplier",
        company: "",
        email: "supplier@example.com",
        phone: "",
        area: "gold-supply",
        message: "Checking settings didn't break the pipeline.",
        consent: true,
      });
    expect(inquiryRes.status).toBe(201);
  });
});
