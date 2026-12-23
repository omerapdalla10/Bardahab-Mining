// Starts a temporary database, the API and the built website for browser tests.
import { spawn, spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const apiDir = path.join(root, "apps/api");
const require = createRequire(path.join(apiDir, "package.json"));
const { MongoMemoryServer } = require("mongodb-memory-server");

const mongo = await MongoMemoryServer.create();
const env = {
  ...process.env,
  MONGODB_URI: mongo.getUri() + "bardahab",
  WEB_ORIGIN: "http://localhost:3000",
  CACHE_REFRESH_SECRET: "e2e-refresh",
};
const run = (args) => spawnSync(process.execPath, ["--import", "tsx", ...args], { cwd: apiDir, env, encoding: "utf8" });

run(["src/scripts/seed-content.ts"]);
const created = run(["src/scripts/create-admin.ts", "E2E Admin", "e2e@example.com"]).stdout;
const password = /Password: (\S+)/.exec(created)[1];
writeFileSync(path.join(root, "tests/e2e/.auth.json"), JSON.stringify({ email: "e2e@example.com", password }));

spawn(process.execPath, ["--import", "tsx", "src/server.ts"], { cwd: apiDir, env, stdio: "inherit" });
const next = path.join(path.dirname(require.resolve("next/package.json", { paths: [path.join(root, "apps/web")] })), "dist/bin/next");
spawn(process.execPath, [next, "start", "-p", "3000"], { cwd: path.join(root, "apps/web"), env, stdio: "inherit" });
