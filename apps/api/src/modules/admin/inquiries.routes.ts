import { Router } from "express";
import {
  addInquiryNoteSchema,
  inquiryListQuerySchema,
  updateInquirySchema,
} from "@bardahab/shared";
import { Inquiry } from "../../db/models/inquiry.js";
import { recordActivity } from "../../db/models/activity-log.js";
import { requireRole, requireSession } from "../../middleware/auth.js";
import { toCsv } from "../../lib/csv.js";

export const inquiriesRouter = Router();
// Each route declares its own guard (not a blanket router.use()) — several
// admin routers share the "/api/admin" mount, and an unconditional router
// -level middleware would run for every path under that prefix, not just
// this router's own routes.
const guard = [requireSession, requireRole("inquiry_handler", "administrator")] as const;
const adminOnly = [requireSession, requireRole("administrator")] as const;

inquiriesRouter.get("/inquiries", ...guard, async (req, res, next) => {
  try {
    const parsed = inquiryListQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      res.status(422).json({ error: { code: "VALIDATION_FAILED", message: "Check the query.", requestId: req.id } });
      return;
    }
    const { status, area, search, page, pageSize } = parsed.data;

    const filter: Record<string, unknown> = {};
    if (status) filter.status = status;
    if (area) filter.area = area;
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { fullName: { $regex: escaped, $options: "i" } },
        { company: { $regex: escaped, $options: "i" } },
        { email: { $regex: escaped, $options: "i" } },
        { reference: { $regex: escaped, $options: "i" } },
      ];
    }

    const [inquiries, total] = await Promise.all([
      Inquiry.find(filter)
        .sort({ receivedAt: -1 })
        .skip((page - 1) * pageSize)
        .limit(pageSize),
      Inquiry.countDocuments(filter),
    ]);

    res.status(200).json({ inquiries, total, page, pageSize });
  } catch (err) {
    next(err);
  }
});

// Export must be declared before "/inquiries/:id" so Express doesn't treat
// "export" as an :id value.
inquiriesRouter.get("/inquiries/export", ...adminOnly, async (req, res, next) => {
  try {
    const parsed = inquiryListQuerySchema.omit({ page: true, pageSize: true }).safeParse(req.query);
    if (!parsed.success) {
      res.status(422).json({ error: { code: "VALIDATION_FAILED", message: "Check the query.", requestId: req.id } });
      return;
    }
    const filter: Record<string, unknown> = {};
    if (parsed.data.status) filter.status = parsed.data.status;
    if (parsed.data.area) filter.area = parsed.data.area;

    const inquiries = await Inquiry.find(filter).sort({ receivedAt: -1 }).limit(10_000).lean();

    const columns = [
      "reference",
      "receivedAt",
      "fullName",
      "company",
      "email",
      "phone",
      "area",
      "status",
      "assignedTo",
      "message",
    ];
    const csv = toCsv(
      inquiries.map((i) => ({ ...i, receivedAt: i.receivedAt.toISOString() })),
      columns,
    );

    await recordActivity({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: "inquiries_exported",
      target: `${inquiries.length} records`,
    });

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="inquiries-${Date.now()}.csv"`);
    res.status(200).send(csv);
  } catch (err) {
    next(err);
  }
});

inquiriesRouter.get("/inquiries/:id", ...guard, async (req, res, next) => {
  try {
    const inquiry = await Inquiry.findById(req.params.id);
    if (!inquiry) {
      res.status(404).json({ error: { code: "NOT_FOUND", message: "No such inquiry.", requestId: req.id } });
      return;
    }
    res.status(200).json({ inquiry });
  } catch (err) {
    next(err);
  }
});

inquiriesRouter.patch("/inquiries/:id", ...guard, async (req, res, next) => {
  try {
    const parsed = updateInquirySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(422).json({ error: { code: "VALIDATION_FAILED", message: "Check the fields.", requestId: req.id } });
      return;
    }

    const inquiry = await Inquiry.findById(req.params.id);
    if (!inquiry) {
      res.status(404).json({ error: { code: "NOT_FOUND", message: "No such inquiry.", requestId: req.id } });
      return;
    }

    if (parsed.data.status) {
      inquiry.status = parsed.data.status;
      inquiry.closedAt = parsed.data.status === "Closed" ? new Date() : null;
    }
    if (parsed.data.assignedTo !== undefined) {
      inquiry.assignedTo = parsed.data.assignedTo;
    }
    await inquiry.save();

    await recordActivity({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: "inquiry_updated",
      target: inquiry.reference,
    });

    res.status(200).json({ inquiry });
  } catch (err) {
    next(err);
  }
});

inquiriesRouter.post("/inquiries/:id/notes", ...guard, async (req, res, next) => {
  try {
    const parsed = addInquiryNoteSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(422).json({ error: { code: "VALIDATION_FAILED", message: "Enter a note.", requestId: req.id } });
      return;
    }

    const inquiry = await Inquiry.findById(req.params.id);
    if (!inquiry) {
      res.status(404).json({ error: { code: "NOT_FOUND", message: "No such inquiry.", requestId: req.id } });
      return;
    }

    inquiry.notes.push({ text: parsed.data.text, author: req.user!.email, at: new Date() });
    await inquiry.save();

    res.status(201).json({ inquiry });
  } catch (err) {
    next(err);
  }
});

inquiriesRouter.delete("/inquiries/:id", ...adminOnly, async (req, res, next) => {
  try {
    const inquiry = await Inquiry.findByIdAndDelete(req.params.id);
    if (!inquiry) {
      res.status(404).json({ error: { code: "NOT_FOUND", message: "No such inquiry.", requestId: req.id } });
      return;
    }
    await recordActivity({
      userId: req.user!.id,
      userEmail: req.user!.email,
      action: "inquiry_deleted",
      target: inquiry.reference,
    });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});
