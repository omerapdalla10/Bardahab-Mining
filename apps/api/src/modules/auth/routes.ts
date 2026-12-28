import { Router } from "express";
import {
  inviteAcceptSchema,
  loginSchema,
  passwordResetConfirmSchema,
  passwordResetRequestSchema,
  totpCodeSchema,
  totpSetupConfirmSchema,
} from "@bardahab/shared";
import { recordActivity } from "../../db/models/activity-log.js";
import { requireSession } from "../../middleware/auth.js";
import { clearSessionCookie, destroySessionToken, setSessionCookie, SESSION_COOKIE } from "../../lib/auth/session.js";
import {
  AuthError,
  acceptInvite,
  confirmPasswordReset,
  confirmTotpSetup,
  loginWithPassword,
  requestPasswordReset,
  verifyLoginCode,
} from "./service.js";

export const authRouter = Router();

const SESSION_MAX_AGE_MS = 12 * 60 * 60 * 1000;

function sendAuthError(res: import("express").Response, requestId: string, err: unknown) {
  if (err instanceof AuthError) {
    const status = err.code === "ACCOUNT_LOCKED" ? 423 : 401;
    res.status(status).json({ error: { code: err.code, message: err.message, requestId } });
    return;
  }
  throw err;
}

authRouter.post("/auth/login", async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(422).json({
        error: { code: "VALIDATION_FAILED", message: "Enter an email and password.", requestId: req.id },
      });
      return;
    }
    const result = await loginWithPassword(parsed.data.email, parsed.data.password);
    if (result.step === "signed_in") {
      // The token goes only in the cookie, never in the response body.
      setSessionCookie(res, result.sessionToken, SESSION_MAX_AGE_MS);
      res.status(200).json({ step: result.step });
      return;
    }
    res.status(200).json(result);
  } catch (err) {
    if (err instanceof AuthError) {
      sendAuthError(res, req.id, err);
      return;
    }
    next(err);
  }
});

authRouter.post("/auth/totp/setup/confirm", async (req, res, next) => {
  try {
    const parsed = totpSetupConfirmSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(422).json({ error: { code: "VALIDATION_FAILED", message: "Enter the 6-digit code.", requestId: req.id } });
      return;
    }
    const { sessionToken, recoveryCodes, user } = await confirmTotpSetup(parsed.data.setupToken, parsed.data.code);
    setSessionCookie(res, sessionToken, SESSION_MAX_AGE_MS);
    res.status(200).json({ name: user.name, role: user.role, recoveryCodes });
  } catch (err) {
    if (err instanceof AuthError) {
      sendAuthError(res, req.id, err);
      return;
    }
    next(err);
  }
});

authRouter.post("/auth/login/verify", async (req, res, next) => {
  try {
    const parsed = totpCodeSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(422).json({ error: { code: "VALIDATION_FAILED", message: "Enter the 6-digit code.", requestId: req.id } });
      return;
    }
    const { sessionToken, user } = await verifyLoginCode(parsed.data.challengeToken, parsed.data.code);
    setSessionCookie(res, sessionToken, SESSION_MAX_AGE_MS);
    res.status(200).json({ name: user.name, role: user.role });
  } catch (err) {
    if (err instanceof AuthError) {
      sendAuthError(res, req.id, err);
      return;
    }
    next(err);
  }
});

authRouter.post("/auth/logout", requireSession, async (req, res, next) => {
  try {
    const token = req.cookies?.[SESSION_COOKIE] as string | undefined;
    if (token) await destroySessionToken(token);
    clearSessionCookie(res);
    if (req.user) {
      await recordActivity({ userId: req.user.id, userEmail: req.user.email, action: "sign_out" });
    }
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

authRouter.get("/auth/me", requireSession, (req, res) => {
  res.status(200).json({ name: req.user!.name, email: req.user!.email, role: req.user!.role });
});

authRouter.post("/auth/reset", async (req, res, next) => {
  try {
    const parsed = passwordResetRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(422).json({ error: { code: "VALIDATION_FAILED", message: "Enter a valid email.", requestId: req.id } });
      return;
    }
    await requestPasswordReset(parsed.data.email);
    // Same reply whether or not the account exists (design doc §6).
    res.status(200).json({ message: "If that account exists, a reset link has been sent." });
  } catch (err) {
    next(err);
  }
});

authRouter.post("/auth/reset/confirm", async (req, res, next) => {
  try {
    const parsed = passwordResetConfirmSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(422).json({
        error: { code: "VALIDATION_FAILED", message: "Password must be at least 12 characters.", requestId: req.id },
      });
      return;
    }
    await confirmPasswordReset(parsed.data.resetToken, parsed.data.password);
    res.status(200).json({ message: "Password updated. Please sign in." });
  } catch (err) {
    if (err instanceof AuthError) {
      sendAuthError(res, req.id, err);
      return;
    }
    next(err);
  }
});

authRouter.post("/auth/invite/accept", async (req, res, next) => {
  try {
    const parsed = inviteAcceptSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(422).json({
        error: { code: "VALIDATION_FAILED", message: "Password must be at least 12 characters.", requestId: req.id },
      });
      return;
    }
    await acceptInvite(parsed.data.inviteToken, parsed.data.password);
    res.status(200).json({ message: "Account activated. Please sign in." });
  } catch (err) {
    if (err instanceof AuthError) {
      sendAuthError(res, req.id, err);
      return;
    }
    next(err);
  }
});
