import path from "node:path";
import { connectDb } from "../db/connection.js";
import { restoreData } from "../lib/backup.js";

const dir = process.argv[2];
if (!dir) {
  console.error("Usage: npm run restore --workspace apps/api -- <folder>");
  process.exit(1);
}
await connectDb(process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/bardahab");
console.log("Restored:", await restoreData(path.resolve(dir), path.resolve("uploads")));
console.log("The folder holds personal data and password hashes. Store it securely.");
process.exit(0);
