import { Router } from "express";
import { ActivityLog } from "../../db/models/activity-log.js";
import { requireRole, requireSession } from "../../middleware/auth.js";

export const activityRouter = Router();
const guard = [requireSession, requireRole("administrator")] as const;

activityRouter.get("/activity", ...guard, async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize) || 25));

    const [entries, total] = await Promise.all([
      ActivityLog.find({})
        .sort({ at: -1 })
        .skip((page - 1) * pageSize)
        .limit(pageSize),
      ActivityLog.countDocuments({}),
    ]);

    res.status(200).json({ entries, total, page, pageSize });
  } catch (err) {
    next(err);
  }
});
