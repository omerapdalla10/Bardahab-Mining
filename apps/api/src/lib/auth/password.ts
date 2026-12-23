import argon2 from "argon2";

// OWASP minimum for argon2id: 19 MiB memory, 2 iterations, 1 parallelism
// (design doc §6, SEC-02).
const ARGON2_OPTIONS: argon2.HashOptions & { raw?: false } = {
  type: argon2.argon2id,
  memoryCost: 19 * 1024,
  timeCost: 2,
  parallelism: 1,
};

const COMMON_PASSWORDS = new Set([
  "password123",
  "123456789012",
  "qwertyuiopas",
  "letmein12345",
  "admin12345678",
]);

export function isCommonPassword(password: string): boolean {
  return COMMON_PASSWORDS.has(password.toLowerCase());
}

export async function hashPassword(password: string): Promise<string> {
  return argon2.hash(password, ARGON2_OPTIONS);
}

export async function verifyPassword(hash: string, password: string): Promise<boolean> {
  try {
    return await argon2.verify(hash, password);
  } catch {
    return false;
  }
}
