import { describe, expect, it } from "vitest";
import { requireRole } from "../../src/middleware/auth.js";

describe("requireRole", () => {
  it("refuses to build a route with no declared role (design doc §4)", () => {
    expect(() => requireRole()).toThrow();
  });
});
