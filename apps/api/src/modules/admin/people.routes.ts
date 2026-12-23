import { Router } from "express";
import { findPersonSchema } from "@bardahab/shared";
import { Inquiry } from "../../db/models/inquiry.js";
import { recordActivity } from "../../db/models/activity-log.js";
import { requireRole, requireSession } from "../../middleware/auth.js";
import { toCsv } from "../../lib/csv.js";

export const peopleRouter = Router();
const guard = [requireSession, requireRole("administrator")] as const;

function buildFilter(query: { email?: string; phone?: string }) {
  const filter: Record<string, unknown> = { $or: [] as Record<string, unknown>[] };
  if (query.email) (filter.$or as Record<string, unknown>[]).push({ email: query.email.toLowerCase() });
  if (query.phone) (filter.$or as Record<string, unknown>[]).push({ phone: query.phone });
  return filter;
}

// DAT-03: find, export and delete one person's data on request.
peopleRouter.get("/people", ...guard, async (req, res, next) => {
  try {
    const parsed = findPersonSchema.safeParse(req.query);
    if (!parsed.success || (!parsed.data.email && !parsed.data.phone)) {
      res.status(422).json({
        error: { code: "VALIDATION_FAILED", message: "Provide an email or phone number.", requestId: req.id },
      });
      return;
    }

    const inquiries = await Inquiry.find(buildFilter(parsed.data)).sort({ receivedAt: -1 });
    res.status(200).json({ inquiries });
  } catch (err) {
    next(err);
  }
});

peopleRouter.get("/people/export", ...guard, async (req, res, next) => {
  try {
    const parsed = findPersonSchema.safeParse(req.query);
    if (!parsed.success || (!parsed.data.email && !parsed.data.phone)) {
      res.status(422).json({
        error: { code: "VALIDATION_FAILED", message: "Provide an email or phone number.", requestId: req.id },
      });
      return;
    }

    const inquiries = await Inquiry.find(buildFilter(parsed.data)).sort({ receivedAt: -1 }).lean();
    const columns = ["reference", "receivedAt", "fullName", "company", "email", "phone", "area", "message", "status"];
    const csv = toCsv(
      inquiries.map((i) => ({ ...i, receivedAt: i.receivedAt.toISOString() })),
      columns,
    );

    await recordActivity({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: "person_data_exported",
      target: parsed.data.email ?? parsed.data.phone ?? null,
    });

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="person-data-${Date.now()}.csv"`);
    res.status(200).send(csv);
  } catch (err) {
    next(err);
  }
});

peopleRouter.delete("/people", ...guard, async (req, res, next) => {
  try {
    const parsed = findPersonSchema.safeParse(req.query);
    if (!parsed.success || (!parsed.data.email && !parsed.data.phone)) {
      res.status(422).json({
        error: { code: "VALIDATION_FAILED", message: "Provide an email or phone number.", requestId: req.id },
      });
      return;
    }

    // Anonymize rather than hard-delete, so yearly counts and traceability
    // survive (design doc §5 "Rules that protect the data").
    const result = await Inquiry.updateMany(buildFilter(parsed.data), {
      $set: {
        fullName: "[removed]",
        company: null,
        email: null,
        phone: null,
        message: "[removed]",
        notes: [],
        emailJobs: [],
        anonymized: true,
      },
    });

    await recordActivity({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: "person_data_deleted",
      target: parsed.data.email ?? parsed.data.phone ?? null,
    });

    res.status(200).json({ matched: result.matchedCount, modified: result.modifiedCount });
  } catch (err) {
    next(err);
  }
});
