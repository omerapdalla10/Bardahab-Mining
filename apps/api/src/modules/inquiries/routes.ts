import { Router } from "express";
import { inquirySchema } from "@bardahab/shared";
import { getSettings } from "../../db/models/settings.js";
import { checkAndIncrementRateLimit } from "../../lib/rate-limit.js";
import { submitInquiry } from "./service.js";

export const inquiriesRouter = Router();

inquiriesRouter.post("/inquiries", async (req, res, next) => {
  try {
    const settings = await getSettings();
    const remoteIp = req.ip ?? "unknown";

    const rateLimit = await checkAndIncrementRateLimit(remoteIp, settings.submissionLimitPerHour);
    if (!rateLimit.allowed) {
      res.setHeader("Retry-After", String(rateLimit.retryAfterSeconds));
      res.status(429).json({
        error: {
          code: "TOO_MANY_REQUESTS",
          message: `Too many submissions. Please try again in ${Math.ceil(rateLimit.retryAfterSeconds / 60)} minutes, or email ${settings.desks.general}.`,
          requestId: req.id,
        },
      });
      return;
    }

    const parsed = inquirySchema.safeParse(req.body);
    if (!parsed.success) {
      const fields: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] ? String(issue.path[0]) : "form";
        fields[key] = issue.message;
      }
      res.status(422).json({
        error: {
          code: "VALIDATION_FAILED",
          message: "Please check the marked fields.",
          fields,
          requestId: req.id,
        },
      });
      return;
    }

    const result = await submitInquiry(parsed.data, remoteIp);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});
