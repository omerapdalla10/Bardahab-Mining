import type { Express } from "express";
import request from "supertest";
import { generateTotpCode } from "./totp.js";
import { TEST_PASSWORD } from "./make-user.js";

const ORIGIN = "http://localhost:3000";

/** Full first-login flow (password → TOTP setup) against a fresh user, returning an authenticated agent. */
export async function loginAsNewUser(app: Express, email: string) {
  const agent = request.agent(app);

  const step1 = await agent
    .post("/api/auth/login")
    .set("Origin", ORIGIN)
    .send({ email, password: TEST_PASSWORD });
  if (step1.body.step !== "totp_setup") {
    throw new Error(`expected totp_setup, got ${JSON.stringify(step1.body)}`);
  }

  const code = await generateTotpCode(step1.body.secretForManualEntry);
  const step2 = await agent
    .post("/api/auth/totp/setup/confirm")
    .set("Origin", ORIGIN)
    .send({ setupToken: step1.body.setupToken, code });

  if (step2.status !== 200) {
    throw new Error(`totp setup confirm failed: ${JSON.stringify(step2.body)}`);
  }

  return agent;
}
