import { randomBytes } from "node:crypto";
import { Router } from "express";
import { inviteUserSchema, updateUserSchema } from "@bardahab/shared";
import { User } from "../../db/models/user.js";
import { recordActivity } from "../../db/models/activity-log.js";
import { requireRole, requireSession } from "../../middleware/auth.js";
import { hashPassword } from "../../lib/auth/password.js";
import { createSessionToken, destroyAllUserSessions } from "../../lib/auth/session.js";
import { getEmailProvider } from "../../lib/email.js";

export const usersRouter = Router();
const guard = [requireSession, requireRole("administrator")] as const;

usersRouter.get("/users", ...guard, async (_req, res, next) => {
  try {
    const users = await User.find({}, { passwordHash: 0, totpSecretEncrypted: 0, recoveryCodeHashes: 0 }).sort({
      createdAt: 1,
    });
    res.status(200).json({ users });
  } catch (err) {
    next(err);
  }
});

usersRouter.post("/users", ...guard, async (req, res, next) => {
  try {
    const parsed = inviteUserSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(422).json({ error: { code: "VALIDATION_FAILED", message: "Check the fields.", requestId: req.id } });
      return;
    }

    const existing = await User.findOne({ email: parsed.data.email.toLowerCase() });
    if (existing) {
      res.status(409).json({ error: { code: "ALREADY_EXISTS", message: "That email is already in use.", requestId: req.id } });
      return;
    }

    // Invitation only (USR-01) — the password set here can never be used to
    // sign in; invite/accept replaces it before the account is usable.
    const throwawayPassword = randomBytes(32).toString("hex");
    const user = await User.create({
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      role: parsed.data.role,
      passwordHash: await hashPassword(throwawayPassword),
    });

    const { token } = await createSessionToken(String(user._id), "invite");
    const inviteUrl = `${process.env.WEB_ORIGIN ?? "http://localhost:3000"}/admin/invite?token=${token}`;

    try {
      await getEmailProvider().send({
        to: user.email,
        subject: "You're invited to the Bardahab admin area",
        text: `${req.user!.name} invited you as ${parsed.data.role}. Set your password within 7 days: ${inviteUrl}`,
      });
    } catch (err) {
      console.error("[users] failed to send invite email:", err);
    }

    await recordActivity({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: "user_invited",
      target: user.email,
    });

    res.status(201).json({ id: user._id, name: user.name, email: user.email, role: user.role });
  } catch (err) {
    next(err);
  }
});

usersRouter.patch("/users/:id", ...guard, async (req, res, next) => {
  try {
    const parsed = updateUserSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(422).json({ error: { code: "VALIDATION_FAILED", message: "Check the fields.", requestId: req.id } });
      return;
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404).json({ error: { code: "NOT_FOUND", message: "No such user.", requestId: req.id } });
      return;
    }

    if (parsed.data.role) user.role = parsed.data.role;
    if (parsed.data.active !== undefined) user.active = parsed.data.active;
    await user.save();

    // Session end: at once, on role change or disabling (design doc §6).
    if (parsed.data.role || parsed.data.active === false) {
      await destroyAllUserSessions(String(user._id));
    }

    await recordActivity({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: "user_updated",
      target: user.email,
    });

    res.status(200).json({ id: user._id, name: user.name, email: user.email, role: user.role, active: user.active });
  } catch (err) {
    next(err);
  }
});
