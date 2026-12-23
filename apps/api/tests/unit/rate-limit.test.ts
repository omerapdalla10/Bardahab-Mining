import { describe, expect, it } from "vitest";
import { checkAndIncrementRateLimit } from "../../src/lib/rate-limit.js";

describe("checkAndIncrementRateLimit (INQ-11)", () => {
  it("allows submissions up to the limit, then blocks", async () => {
    const ip = `203.0.113.${Math.floor(Math.random() * 255)}`;
    const limit = 5;

    for (let i = 0; i < limit; i++) {
      const result = await checkAndIncrementRateLimit(ip, limit);
      expect(result.allowed).toBe(true);
    }

    const blocked = await checkAndIncrementRateLimit(ip, limit);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("tracks separate IPs independently", async () => {
    const ipA = `203.0.113.${Math.floor(Math.random() * 255)}`;
    const ipB = `203.0.113.${Math.floor(Math.random() * 255)}`;

    const resultA = await checkAndIncrementRateLimit(ipA, 1);
    const resultB = await checkAndIncrementRateLimit(ipB, 1);

    expect(resultA.allowed).toBe(true);
    expect(resultB.allowed).toBe(true);
  });
});
