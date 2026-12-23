import { describe, expect, it } from "vitest";
import { eatYear, generateReference } from "../../src/lib/reference.js";

describe("eatYear", () => {
  it("uses East Africa Time (UTC+3), not UTC", () => {
    // 23:30 UTC on Dec 31 is 02:30 EAT on Jan 1 — the year must roll over.
    const lastMinuteOfYearUtc = new Date("2026-12-31T23:30:00.000Z");
    expect(eatYear(lastMinuteOfYearUtc)).toBe(2027);
  });

  it("stays in the same year when EAT doesn't cross midnight", () => {
    const midday = new Date("2026-06-15T12:00:00.000Z");
    expect(eatYear(midday)).toBe(2026);
  });
});

describe("generateReference", () => {
  it("produces the BMC-<year>-NNNNN format", async () => {
    const ref = await generateReference(new Date("2027-01-10T07:15:00.000Z"));
    expect(ref).toMatch(/^BMC-2027-\d{5}$/);
  });

  it("never issues the same reference twice, even concurrently", async () => {
    const date = new Date("2030-05-01T00:00:00.000Z");
    const refs = await Promise.all(Array.from({ length: 25 }, () => generateReference(date)));
    expect(new Set(refs).size).toBe(refs.length);
  });
});
