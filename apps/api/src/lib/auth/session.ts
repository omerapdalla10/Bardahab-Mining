import { createHash, randomBytes } from "node:crypto";
import type { Response } from "express";
import { Session, type SessionType } from "../../db/models/session.js";
import { User, type UserDoc } from "../../db/models/user.js";

export const SESSION_COOKIE = "bmc_session";
const IDLE_TIMEOUT_MS = 30 * 60 * 1000;
const ABSOLUTE_MAX_MS = 12 * 60 * 60 * 1000;
const MFA_PENDING_TTL_MS = 5 * 60 * 1000;
const TOTP_SETUP_TTL_MS = 10 * 60 * 1000;
const RESET_TTL_MS = 60 * 60 * 1000;
const INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function newToken(): string {
  return randomBytes(32).toString("base64url");
}

function ttlForType(type: SessionType): number {
  switch (type) {
    case "session":
      return ABSOLUTE_MAX_MS;
    case "mfa_pending":
      return MFA_PENDING_TTL_MS;
    case "totp_setup":
      return TOTP_SETUP_TTL_MS;
    case "reset":
      return RESET_TTL_MS;
    case "invite":
      return INVITE_TTL_MS;
  }
}

export async function createSessionToken(
  userId: string,
  type: SessionType,
  payload?: Record<string, unknown>,
): Promise<{ token: string; expiresAt: Date }> {
  const token = newToken();
  const expiresAt = new Date(Date.now() + ttlForType(type));
  await Session.create({
    tokenHash: hashToken(token),
    type,
    userId,
    payload,
    expiresAt,
    lastSeenAt: new Date(),
  });
  return { token, expiresAt };
}

/** Looks the token up without deleting it — the caller decides when it's spent. */
export async function findSessionByToken(token: string, type: SessionType) {
  const tokenHash = hashToken(token);
  const session = await Session.findOne({ tokenHash, type });
  if (!session) return null;
  if (session.expiresAt.getTime() < Date.now()) {
    await Session.deleteOne({ _id: session._id });
    return null;
  }
  return session;
}

export async function consumeSessionToken(token: string, type: SessionType) {
  const session = await findSessionByToken(token, type);
  if (!session) return null;
  await Session.deleteOne({ _id: session._id });
  return session;
}

/** Session cookie end: 30 min idle, 12h absolute (design doc §6, USR-06). */
export async function resolveActiveSession(token: string) {
  const tokenHash = hashToken(token);
  const session = await Session.findOne({ tokenHash, type: "session" });
  if (!session) return null;

  const now = Date.now();
  if (session.expiresAt.getTime() < now) {
    await Session.deleteOne({ _id: session._id });
    return null;
  }
  if (now - session.lastSeenAt.getTime() > IDLE_TIMEOUT_MS) {
    await Session.deleteOne({ _id: session._id });
    return null;
  }

  const user = await User.findById(session.userId);
  if (!user || !user.active) {
    await Session.deleteOne({ _id: session._id });
    return null;
  }

  session.lastSeenAt = new Date();
  await session.save();

  return { session, user };
}

export async function destroySessionToken(token: string): Promise<void> {
  await Session.deleteOne({ tokenHash: hashToken(token) });
}

/** Ends every active session for a user at once — sign-out, reset, role change, disable. */
export async function destroyAllUserSessions(userId: string): Promise<void> {
  await Session.deleteMany({ userId, type: "session" });
}

export function setSessionCookie(res: Response, token: string, maxAgeMs: number): void {
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: maxAgeMs,
    path: "/",
  });
}

export function clearSessionCookie(res: Response): void {
  res.clearCookie(SESSION_COOKIE, { path: "/" });
}

export type { UserDoc };
