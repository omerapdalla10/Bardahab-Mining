import { cp, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import mongoose from "mongoose";

// Short-lived records that must not come back after a restore.
const SKIP = new Set(["sessions", "rateLimits", "ratelimits"]);
const { EJSON } = mongoose.mongo.BSON;

/** DAT-06 / AVL-02: every collection as JSON, plus uploaded files. */
export async function exportData(dir: string, uploadsDir: string): Promise<Record<string, number>> {
  const db = mongoose.connection.db!;
  await mkdir(path.join(dir, "data"), { recursive: true });
  const counts: Record<string, number> = {};
  for (const { name } of await db.listCollections().toArray()) {
    if (SKIP.has(name) || name.startsWith("system.")) continue;
    const docs = await db.collection(name).find().toArray();
    await writeFile(path.join(dir, "data", `${name}.json`), EJSON.stringify(docs, { relaxed: false }));
    counts[name] = docs.length;
  }
  await cp(uploadsDir, path.join(dir, "uploads"), { recursive: true });
  return counts;
}

/** Restores into an empty database only, so it can never overwrite live data. */
export async function restoreData(dir: string, uploadsDir: string): Promise<Record<string, number>> {
  const db = mongoose.connection.db!;
  const files = (await readdir(path.join(dir, "data"))).filter((f) => f.endsWith(".json"));
  for (const file of files) {
    const name = path.basename(file, ".json");
    if ((await db.collection(name).countDocuments()) > 0) {
      throw new Error(`Collection "${name}" is not empty. Restore into an empty database.`);
    }
  }
  const counts: Record<string, number> = {};
  for (const file of files) {
    const name = path.basename(file, ".json");
    const docs = EJSON.parse(await readFile(path.join(dir, "data", file), "utf8"), { relaxed: false }) as object[];
    if (docs.length) await db.collection(name).insertMany(docs);
    counts[name] = docs.length;
  }
  await cp(path.join(dir, "uploads"), uploadsDir, { recursive: true });
  return counts;
}
