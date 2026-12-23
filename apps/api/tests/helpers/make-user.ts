import { randomUUID } from "node:crypto";
import type { StaffRole } from "@bardahab/shared";
import { User } from "../../src/db/models/user.js";
import { hashPassword } from "../../src/lib/auth/password.js";

export const TEST_PASSWORD = "a-strong-test-password-12";

export async function makeUser(role: StaffRole) {
  const email = `${role}-${randomUUID().slice(0, 8)}@example.com`;
  const user = await User.create({
    name: `Test ${role}`,
    email,
    role,
    passwordHash: await hashPassword(TEST_PASSWORD),
  });
  return { id: String(user._id), email, role };
}
