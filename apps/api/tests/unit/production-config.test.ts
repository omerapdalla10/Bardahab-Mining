import { describe, expect, it } from "vitest";
import { findProductionConfigProblems } from "../../src/lib/production-config.js";

const good = {
  NODE_ENV: "production",
  MONGODB_URI: "mongodb+srv://cluster/db",
  WEB_ORIGIN: "https://www.bardahab.com",
  TOTP_ENCRYPTION_KEY: "a",
  RATE_LIMIT_SECRET: "b",
  CACHE_REFRESH_SECRET: "c",
};

describe("production settings (SEC-05)", () => {
  it("accepts a complete configuration", () => {
    expect(findProductionConfigProblems(good)).toEqual([]);
  });

  it("names missing and development-only secrets", () => {
    const env = { ...good, TOTP_ENCRYPTION_KEY: undefined, RATE_LIMIT_SECRET: "dev-only-secret-change-me" };
    expect(findProductionConfigProblems(env)).toEqual(["TOTP_ENCRYPTION_KEY", "RATE_LIMIT_SECRET"]);
  });

  it("does not apply outside production", () => {
    expect(findProductionConfigProblems({})).toEqual([]);
  });
});
