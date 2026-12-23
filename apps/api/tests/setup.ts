import { beforeAll } from "vitest";
import { connectDb } from "../src/db/connection.js";

beforeAll(async () => {
  await connectDb(process.env.MONGODB_URI!);
});
