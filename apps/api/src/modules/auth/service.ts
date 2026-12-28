import { User, type UserHydrated } from "../../db/models/user.js";
import { recordActivity } from "../../db/models/activity-log.js";
import { hashPassword, isCommonPassword, verifyPassword } from "../../lib/auth/password.js";
import {
  generateRecoveryCodes,
  generateTotpSecret,
  hashRecoveryCode,
  totpQrCodeDataUrl,
  verifyTotpCode,
} from "../../lib/auth/totp.js";
import {
  createSessionToken,
  consumeSessionToken,
  destroyAllUserSessions,
  findSessionByToken,
} from "../../lib/auth/session.js";

const LOCKOUT_THRESHOLD = 5;
const LOCKOUT_WINDOW_MS = 15 * 60 * 1000;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000;

export class AuthError extends Error {
  constructor(
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

function isLocked(user: UserHydrated): boolean {
  return Boolean(user.lockedUntil && user.lockedUntil.getTime() > Date.now());
}

async function registerFailedAttempt(user: UserHydrated): Promise<void> {
  user.failedAttempts += 1;
  if (user.failedAttempts >= LOCKOUT_THRESHOLD) {
    user.lockedUntil = new Date(Date.now() + LOCKOUT_DURATION_MS);
    user.failedAttempts = 0;
  }
  await user.save();
}

export type LoginResult =
  | { step: "totp_setup"; setupToken: string; qrCodeDataUrl: string; secretForManualEntry: string }
  | { step: "totp_code"; challengeToken: string }
  | { step: "signed_in"; sessionToken: string };

/** Step 1: email + password. USR-04: 5 failures in 15 min locks for 15 min. */
export async function loginWithPassword(email: string, password: string): Promise<LoginResult> {
  const user = await User.findOne({ email: email.toLowerCase(), active: true });
  const genericError = new AuthError("INVALID_CREDENTIALS", "Incorrect email or password.");

  if (!user) {
    // Still hash something so the response time doesn't reveal account existence.
    await verifyPassword(
      "$argon2id$v=19$m=19456,t=2,p=1$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
      password,
    );
    throw genericError;
  }

  if (isLocked(user)) {
    throw new AuthError("ACCOUNT_LOCKED", "Too many attempts. Try again in a few minutes.");
  }

  const passwordOk = await verifyPassword(user.passwordHash, password);
  if (!passwordOk) {
    await registerFailedAttempt(user);
    throw genericError;
  }

  user.failedAttempts = 0;
  await user.save();

  // ADMIN_2FA=off skips the authenticator code. Any other value keeps it on.
  if (process.env.ADMIN_2FA === "off") {
    user.lastSignInAt = new Date();
    await user.save();
    const { token } = await createSessionToken(String(user._id), "session");
    await recordActivity({ userId: String(user._id), userEmail: user.email, action: "sign_in" });
    return { step: "signed_in", sessionToken: token };
  }

  if (!user.totpSecretEncrypted) {
    const secret = generateTotpSecret();
    const [qrCodeDataUrl, { token }] = await Promise.all([
      totpQrCodeDataUrl(secret, user.email),
      createSessionToken(String(user._id), "totp_setup", { secret }),
    ]);
    return { step: "totp_setup", setupToken: token, qrCodeDataUrl, secretForManualEntry: secret };
  }

  const { token } = await createSessionToken(String(user._id), "mfa_pending");
  return { step: "totp_code", challengeToken: token };
}

/** Finishes first-login TOTP setup: verifies the code once, then activates it. */
export async function confirmTotpSetup(
  setupToken: string,
  code: string,
): Promise<{ sessionToken: string; recoveryCodes: string[]; user: UserHydrated }> {
  const session = await findSessionByToken(setupToken, "totp_setup");
  if (!session) throw new AuthError("EXPIRED", "That setup link has expired. Please sign in again.");

  const secret = session.payload?.secret as string | undefined;
  if (!secret || !(await verifyTotpCode(secret, code))) {
    throw new AuthError("INVALID_CODE", "That code is not correct.");
  }

  const user = await User.findById(session.userId);
  if (!user) throw new AuthError("NOT_FOUND", "Account no longer exists.");

  const { encryptSecret } = await import("../../lib/auth/crypto.js");
  const recoveryCodes = generateRecoveryCodes();

  user.totpSecretEncrypted = encryptSecret(secret);
  user.recoveryCodeHashes = recoveryCodes.map(hashRecoveryCode);
  user.lastSignInAt = new Date();
  await user.save();

  await consumeSessionToken(setupToken, "totp_setup");
  const { token } = await createSessionToken(String(user._id), "session");
  await recordActivity({ userId: String(user._id), userEmail: user.email, action: "sign_in" });

  return { sessionToken: token, recoveryCodes, user };
}

/** Step 2: the 6-digit code (or a single-use recovery code). */
export async function verifyLoginCode(
  challengeToken: string,
  code: string,
): Promise<{ sessionToken: string; user: UserHydrated }> {
  const session = await findSessionByToken(challengeToken, "mfa_pending");
  if (!session) throw new AuthError("EXPIRED", "That sign-in attempt has expired. Please sign in again.");

  const user = await User.findById(session.userId);
  if (!user || !user.active || !user.totpSecretEncrypted) {
    throw new AuthError("NOT_FOUND", "Account no longer available.");
  }

  const { decryptSecret } = await import("../../lib/auth/crypto.js");
  const secret = decryptSecret(user.totpSecretEncrypted);

  const codeValid = await verifyTotpCode(secret, code);
  const recoveryIndex = codeValid ? -1 : user.recoveryCodeHashes.indexOf(hashRecoveryCode(code));
  const recoveryUsed = !codeValid && recoveryIndex !== -1;

  if (!codeValid && !recoveryUsed) {
    await registerFailedAttempt(user);
    throw new AuthError("INVALID_CODE", "That code is not correct.");
  }

  if (recoveryUsed) {
    user.recoveryCodeHashes.splice(recoveryIndex, 1);
  }
  user.failedAttempts = 0;
  user.lastSignInAt = new Date();
  await user.save();

  await consumeSessionToken(challengeToken, "mfa_pending");
  const { token } = await createSessionToken(String(user._id), "session");
  await recordActivity({ userId: String(user._id), userEmail: user.email, action: "sign_in" });

  return { sessionToken: token, user };
}

export async function requestPasswordReset(email: string): Promise<void> {
  const user = await User.findOne({ email: email.toLowerCase(), active: true });
  // The reply is the same whether or not the account exists (design doc §6).
  if (!user) return;

  const { token } = await createSessionToken(String(user._id), "reset");
  const { getEmailProvider } = await import("../../lib/email.js");
  const resetUrl = `${process.env.WEB_ORIGIN ?? "http://localhost:3000"}/admin/reset?token=${token}`;
  try {
    await getEmailProvider().send({
      to: user.email,
      subject: "Reset your Bardahab admin password",
      text: `Use this link within 60 minutes to reset your password: ${resetUrl}`,
    });
  } catch (err) {
    console.error("[auth] failed to send reset email:", err);
  }
}

export async function confirmPasswordReset(resetToken: string, password: string): Promise<void> {
  const session = await consumeSessionToken(resetToken, "reset");
  if (!session) throw new AuthError("EXPIRED", "That reset link has expired.");
  if (isCommonPassword(password)) {
    throw new AuthError("WEAK_PASSWORD", "Choose a less common password.");
  }

  const user = await User.findById(session.userId);
  if (!user) throw new AuthError("NOT_FOUND", "Account no longer exists.");

  user.passwordHash = await hashPassword(password);
  user.failedAttempts = 0;
  user.lockedUntil = null;
  await user.save();

  // Session end: at once, on password reset (design doc §6).
  await destroyAllUserSessions(String(user._id));
  await recordActivity({ userId: String(user._id), userEmail: user.email, action: "password_reset" });
}

export async function acceptInvite(inviteToken: string, password: string): Promise<void> {
  const session = await consumeSessionToken(inviteToken, "invite");
  if (!session) throw new AuthError("EXPIRED", "That invitation has expired.");
  if (isCommonPassword(password)) {
    throw new AuthError("WEAK_PASSWORD", "Choose a less common password.");
  }

  const user = await User.findById(session.userId);
  if (!user) throw new AuthError("NOT_FOUND", "Account no longer exists.");

  user.passwordHash = await hashPassword(password);
  await user.save();
  await recordActivity({ userId: String(user._id), userEmail: user.email, action: "invite_accepted" });
}
