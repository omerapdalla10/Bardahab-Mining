import type { NextFunction, Request, Response } from "express";
import type { StaffRole } from "../db/models/user.js";
import { resolveActiveSession, SESSION_COOKIE } from "../lib/auth/session.js";

export interface AuthedUser {
  id: string;
  name: string;
  email: string;
  role: StaffRole;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthedUser;
    }
  }
}

/** Every /api/admin route checks the session on the server (API-03). */
export async function requireSession(req: Request, res: Response, next: NextFunction): Promise<void> {
  const token = req.cookies?.[SESSION_COOKIE] as string | undefined;
  if (!token) {
    res.status(401).json({ error: { code: "NOT_SIGNED_IN", message: "Please sign in.", requestId: req.id } });
    return;
  }

  const resolved = await resolveActiveSession(token);
  if (!resolved) {
    res.status(401).json({ error: { code: "SESSION_EXPIRED", message: "Please sign in again.", requestId: req.id } });
    return;
  }

  req.user = {
    id: String(resolved.user._id),
    name: resolved.user.name,
    email: resolved.user.email,
    role: resolved.user.role,
  };
  next();
}

/** A route with no declared role refuses to start (design doc §4). */
export function requireRole(...roles: StaffRole[]) {
  if (roles.length === 0) {
    throw new Error("requireRole() needs at least one role");
  }
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({
        error: { code: "FORBIDDEN", message: "Your role cannot do this.", requestId: req.id },
      });
      return;
    }
    next();
  };
}
