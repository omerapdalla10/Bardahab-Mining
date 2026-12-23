import { Router } from "express";
import { getDbState } from "../db/connection.js";
import { Inquiry } from "../db/models/inquiry.js";

export const healthRouter = Router();

healthRouter.get("/health", (_req, res) => {
  const db = getDbState();
  const ok = db === "connected";
  res.status(ok ? 200 : 503).json({ status: ok ? "ok" : "degraded", db });
});

// AVL-05, design doc §4: a fault once an email job has failed three times
// or given up — no inquiry details are exposed here (public endpoint).
healthRouter.get("/health/delivery", async (_req, res, next) => {
  try {
    const faultCount = await Inquiry.countDocuments({
      $or: [{ "emailJobs.state": "failed" }, { "emailJobs.attempts": { $gte: 3 } }],
    });
    const ok = faultCount === 0;
    res.status(ok ? 200 : 503).json({ status: ok ? "ok" : "fault", faultCount });
  } catch (err) {
    next(err);
  }
});
