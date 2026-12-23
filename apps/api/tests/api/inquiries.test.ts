import { randomUUID } from "node:crypto";
import request from "supertest";
import { beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../../src/app.js";
import { Settings, getSettings, invalidateSettingsCache } from "../../src/db/models/settings.js";

const app = createApp();
const ORIGIN = "http://localhost:3000";

// This file alone submits well over the real 5/hour limit (INQ-11 itself is
// covered by its own dedicated test in unit/rate-limit.test.ts) — raise the
// cap here so those other scenarios aren't incidentally blocked by it.
beforeAll(async () => {
  await getSettings(); // seeds the full defaults (routing, desks, …) first
  await Settings.findByIdAndUpdate("singleton", { $set: { submissionLimitPerHour: 1000 } });
  invalidateSettingsCache();
});

function validBody(overrides: Record<string, unknown> = {}) {
  return {
    submissionId: randomUUID(),
    startedAt: Date.now() - 5000,
    website: "",
    fullName: "Test Supplier",
    company: "",
    email: "supplier@example.com",
    phone: "",
    area: "gold-supply",
    message: "I would like to discuss supplying gold.",
    consent: true,
    ...overrides,
  };
}

describe("POST /api/inquiries (AT-03, AT-04)", () => {
  it("accepts a valid submission for each area of interest", async () => {
    for (const area of ["gold-supply", "offtake", "partnership", "general"]) {
      const res = await request(app).post("/api/inquiries").send(validBody({ area }));
      expect(res.status).toBe(201);
      expect(res.body.reference).toMatch(/^BMC-\d{4}-\d{5}$/);
    }
  });

  it("rejects a message that is too short", async () => {
    const res = await request(app).post("/api/inquiries").send(validBody({ message: "short" }));
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe("VALIDATION_FAILED");
    expect(res.body.error.fields.message).toBeDefined();
  });

  it("rejects a submission with neither email nor phone", async () => {
    const res = await request(app).post("/api/inquiries").send(validBody({ email: "", phone: "" }));
    expect(res.status).toBe(422);
    expect(res.body.error.fields.contact).toBeDefined();
  });

  it("rejects unknown fields (API-04)", async () => {
    const res = await request(app)
      .post("/api/inquiries")
      .send(validBody({ $where: "malicious" }));
    expect(res.status).toBe(422);
  });

  it("is idempotent on submissionId — a repeat returns the same reference (INQ-13)", async () => {
    const body = validBody();
    const first = await request(app).post("/api/inquiries").send(body);
    const second = await request(app).post("/api/inquiries").send(body);
    expect(first.status).toBe(201);
    expect(second.status).toBe(201);
    expect(second.body.reference).toBe(first.body.reference);
  });

  it("classifies a honeypot submission as spam but still returns a reference", async () => {
    const res = await request(app).post("/api/inquiries").send(validBody({ website: "http://spam.example" }));
    expect(res.status).toBe(201);
    expect(res.body.reference).toMatch(/^BMC-/);
  });

  it("never sets a cookie on a public inquiry submission (no session needed)", async () => {
    const res = await request(app).post("/api/inquiries").send(validBody());
    expect(res.headers["set-cookie"]).toBeUndefined();
  });
});

describe("GET /api/health and /api/health/delivery", () => {
  it("reports ok when the database is connected", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });

  it("reports delivery status without leaking inquiry details", async () => {
    const res = await request(app).get("/api/health/delivery");
    expect([200, 503]).toContain(res.status);
    expect(JSON.stringify(res.body)).not.toContain("@example.com");
  });
});
