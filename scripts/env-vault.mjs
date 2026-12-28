// Locks the .env files into one encrypted file, and opens it again.
//   npm run env:lock     creates env.vault
//   npm run env:unlock   restores the .env files from env.vault
// Without the password the vault cannot be opened, so do not lose it.
import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";

const FILES = ["apps/api/.env", "apps/web/.env"];
const VAULT = "env.vault";

function ask(question) {
  if (process.env.ENV_VAULT_PASSWORD) return Promise.resolve(process.env.ENV_VAULT_PASSWORD);
  if (!process.stdin.isTTY) return fail("Run this in your own terminal window, so you can type the password.");
  let hidden = false;
  const output = new Writable({
    write(chunk, _encoding, done) {
      if (!hidden) process.stdout.write(chunk);
      done();
    },
  });
  const reader = createInterface({ input: process.stdin, output, terminal: true });
  return new Promise((resolve) => {
    reader.question(question, (answer) => {
      reader.close();
      process.stdout.write("\n");
      resolve(answer);
    });
    hidden = true;
  });
}

function fail(message) {
  console.error(message);
  process.exit(1);
}

const keyFrom = (password, salt) => scryptSync(password, salt, 32, { N: 2 ** 17, r: 8, p: 1, maxmem: 256 * 1024 * 1024 });

async function lock() {
  const found = FILES.filter((file) => existsSync(file));
  if (found.length === 0) fail("No .env files to lock.");
  const password = await ask("New vault password (12 characters or more): ");
  if (password.length < 12) fail("Too short. Use 12 characters or more.");
  if (password !== (await ask("Type it again: "))) fail("The two passwords differ.");

  const salt = randomBytes(16);
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", keyFrom(password, salt), iv);
  const plain = JSON.stringify(Object.fromEntries(found.map((file) => [file, readFileSync(file, "utf8")])));
  const data = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  writeFileSync(VAULT, Buffer.concat([salt, iv, cipher.getAuthTag(), data]));
  console.log(`Locked ${found.join(" and ")} into ${VAULT}.`);
}

async function unlock() {
  if (!existsSync(VAULT)) fail(`${VAULT} was not found.`);
  const vault = readFileSync(VAULT);
  const password = await ask("Vault password: ");
  const decipher = createDecipheriv("aes-256-gcm", keyFrom(password, vault.subarray(0, 16)), vault.subarray(16, 28));
  decipher.setAuthTag(vault.subarray(28, 44));
  let files;
  try {
    files = JSON.parse(Buffer.concat([decipher.update(vault.subarray(44)), decipher.final()]).toString("utf8"));
  } catch {
    fail("Wrong password, or the vault is damaged.");
  }
  for (const file of FILES) {
    if (!(file in files)) continue;
    if (existsSync(file)) console.log(`${file} already exists, so it was left alone.`);
    else {
      writeFileSync(file, files[file]);
      console.log(`Restored ${file}.`);
    }
  }
}

const command = process.argv[2];
if (command === "lock") await lock();
else if (command === "unlock") await unlock();
else fail("Use: node scripts/env-vault.mjs lock | unlock");
