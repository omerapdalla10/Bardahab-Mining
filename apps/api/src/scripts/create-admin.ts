import { randomBytes } from "node:crypto";
import { connectDb } from "../db/connection.js";
import { User } from "../db/models/user.js";
import { hashPassword } from "../lib/auth/password.js";

/**
 * USR-01 / design doc §6: "the first administrator is created by a one-time
 * command." Run with: npx tsx src/scripts/create-admin.ts <name> <email>
 */
async function main() {
  const [name, email] = process.argv.slice(2);
  if (!name || !email) {
    console.error("Usage: tsx src/scripts/create-admin.ts <name> <email>");
    process.exit(1);
  }

  await connectDb(process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/bardahab");

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    console.error(`A user with email ${email} already exists.`);
    process.exit(1);
  }

  const tempPassword = randomBytes(12).toString("base64url");
  await User.create({
    name,
    email: email.toLowerCase(),
    role: "administrator",
    passwordHash: await hashPassword(tempPassword),
  });

  console.log("Administrator created.");
  console.log(`  Email:    ${email}`);
  console.log(`  Password: ${tempPassword}`);
  console.log("Sign in and set up your authenticator app on first login. This password is shown only once.");

  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
