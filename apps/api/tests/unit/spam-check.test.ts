import { afterEach, describe, expect, it, vi } from "vitest";
import { checkSpam } from "../../src/lib/spam-check.js";

describe("checkSpam", () => {
  afterEach(() => {
    delete process.env.TURNSTILE_SECRET_KEY;
    vi.unstubAllGlobals();
  });

  it("fails when the honeypot field is filled in", async () => {
    const result = await checkSpam({ website: "http://spam.example", startedAt: Date.now() - 5000 });
    expect(result).toBe("failed");
  });

  it("fails when the form is submitted faster than humanly possible", async () => {
    const result = await checkSpam({ website: "", startedAt: Date.now() });
    expect(result).toBe("failed");
  });

  it("passes a normal submission when Turnstile isn't configured (EXT-04)", async () => {
    const result = await checkSpam({ website: "", startedAt: Date.now() - 5000 });
    expect(result).toBe("not_checked");
  });

  it("verifies against Turnstile when a secret key is configured", async () => {
    process.env.TURNSTILE_SECRET_KEY = "test-secret";
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ success: true }), { status: 200 })),
    );
    const result = await checkSpam({
      website: "",
      startedAt: Date.now() - 5000,
      spamToken: "a-token",
    });
    expect(result).toBe("passed");
  });

  it("degrades to not_checked if Turnstile is unreachable, so real visitors still get through (EXT-04)", async () => {
    process.env.TURNSTILE_SECRET_KEY = "test-secret";
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("network down");
      }),
    );
    const result = await checkSpam({
      website: "",
      startedAt: Date.now() - 5000,
      spamToken: "a-token",
    });
    expect(result).toBe("not_checked");
  });
});
