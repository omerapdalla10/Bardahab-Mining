import { mkdtemp, readFile, rm, writeFile, mkdir } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import mongoose from "mongoose";
import { describe, expect, it } from "vitest";
import { exportData, restoreData } from "../../src/lib/backup.js";

describe("backup and restore (AT-11, DAT-06)", () => {
  it("restores records with their types, and files, and refuses to overwrite", async () => {
    const tmp = await mkdtemp(path.join(os.tmpdir(), "bmc-backup-"));
    const uploads = path.join(tmp, "uploads");
    await mkdir(uploads);
    await writeFile(path.join(uploads, "a.txt"), "file");
    const db = mongoose.connection.db!;
    await db.dropDatabase();
    const original = { _id: new mongoose.Types.ObjectId(), at: new Date("2026-01-02T03:04:05Z"), n: "x" };
    await db.collection("things").insertOne(original);

    await exportData(path.join(tmp, "out"), uploads);
    const restored = path.join(tmp, "restored");
    await expect(restoreData(path.join(tmp, "out"), restored)).rejects.toThrow(/not empty/);

    await db.dropDatabase();
    await restoreData(path.join(tmp, "out"), restored);
    expect(await db.collection("things").findOne()).toEqual(original);
    expect(await readFile(path.join(restored, "a.txt"), "utf8")).toBe("file");
    await rm(tmp, { recursive: true, force: true });
  });
});
