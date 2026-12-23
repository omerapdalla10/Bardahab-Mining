import { describe, expect, it } from "vitest";
import { toCsv } from "../../src/lib/csv.js";

describe("toCsv", () => {
  it("neutralizes formula-injection prefixes (=, +, -, @)", () => {
    const csv = toCsv(
      [{ name: "=cmd|'/c calc'!A1" }, { name: "+1" }, { name: "-1" }, { name: "@SUM(1,1)" }, { name: "normal" }],
      ["name"],
    );
    const lines = csv.split("\r\n").slice(1);
    expect(lines[0]).toBe(`"'=cmd|'/c calc'!A1"`);
    expect(lines[1]).toBe(`"'+1"`);
    expect(lines[2]).toBe(`"'-1"`);
    expect(lines[3]).toBe(`"'@SUM(1,1)"`);
    expect(lines[4]).toBe(`"normal"`);
  });

  it("escapes embedded quotes", () => {
    const csv = toCsv([{ name: 'say "hi"' }], ["name"]);
    expect(csv.split("\r\n")[1]).toBe(`"say ""hi"""`);
  });

  it("writes an empty cell for null or undefined", () => {
    const csv = toCsv([{ name: null, other: undefined }], ["name", "other"]);
    expect(csv.split("\r\n")[1]).toBe(`"",""`);
  });
});
