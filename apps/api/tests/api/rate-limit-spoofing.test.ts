import { randomUUID } from "node:crypto";
import request from "supertest";
import { afterAll, describe, expect, it } from "vitest";
import { createApp } from "../../src/app.js";
import { Settings, getSettings, invalidateSettingsCache } from "../../src/db/models/settings.js";

const app = createApp();

async function setLimit(limit: number) {
  await getSettings();
  await Settings.findByIdAndUpdate("singleton", { $set: { submissionLimitPerHour: limit } });
  invalidateSettingsCache();
}

afterAll(() => setLimit(5));

describe("inquiry rate limit (INQ-11)", () => {
  it("cannot be bypassed by writing a fake address into X-Forwarded-For", async () => {
    await setLimit(2);
    const statuses: number[] = [];
    for (let i = 0; i < 3; i++) {
      const res = await request(app)
        .post("/api/inquiries")
        // Visitor-supplied value first, then the address the proxy appends.
        .set("X-Forwarded-For", `10.0.0.${i}, 203.0.113.7`)
        .send({
          submissionId: randomUUID(),
          startedAt: Date.now() - 5000,
          website: "",
          fullName: "Test Supplier",
          company: "",
          email: "supplier@example.com",
          phone: "",
          area: "general",
          message: "Checking the hourly limit.",
          consent: true,
        });
      statuses.push(res.status);
    }
    expect(statuses).toEqual([201, 201, 429]);
  });
});
