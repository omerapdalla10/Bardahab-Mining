import type { NextFunction, Request, Response } from "express";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * SEC-07: an Origin check on every request that changes data, alongside the
 * SameSite cookie — defense in depth against cross-site request forgery.
 */
export function requireSameOrigin(req: Request, res: Response, next: NextFunction): void {
  if (SAFE_METHODS.has(req.method)) {
    next();
    return;
  }

  const allowedOrigin = process.env.WEB_ORIGIN ?? "http://localhost:3000";
  const origin = req.headers.origin;

  if (origin !== allowedOrigin) {
    res.status(403).json({
      error: { code: "FORBIDDEN", message: "Request origin not allowed.", requestId: req.id },
    });
    return;
  }
  next();
}
