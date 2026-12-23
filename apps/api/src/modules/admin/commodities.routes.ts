import { Router } from "express";
import { commodityContentSchema, createCommoditySchema, reorderCommoditiesSchema } from "@bardahab/shared";
import { Commodity } from "../../db/models/commodity.js";
import { recordVersion } from "../../db/models/content-version.js";
import { recordActivity } from "../../db/models/activity-log.js";
import { requireRole, requireSession } from "../../middleware/auth.js";
import { refreshPublicCache } from "../../lib/cache-refresh.js";

export const commoditiesRouter = Router();
const guard = [requireSession, requireRole("editor", "administrator")] as const;
const adminOnly = [requireSession, requireRole("administrator")] as const;

commoditiesRouter.get("/commodities", ...guard, async (_req, res, next) => {
  try {
    const commodities = await Commodity.find({}).sort({ order: 1 });
    res.status(200).json({ commodities });
  } catch (err) {
    next(err);
  }
});

commoditiesRouter.post("/commodities", ...guard, async (req, res, next) => {
  try {
    const parsed = createCommoditySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(422).json({ error: { code: "VALIDATION_FAILED", message: "Check the fields.", requestId: req.id } });
      return;
    }
    const existing = await Commodity.findOne({ slug: parsed.data.slug });
    if (existing) {
      res.status(409).json({ error: { code: "ALREADY_EXISTS", message: "That slug is already used.", requestId: req.id } });
      return;
    }
    const count = await Commodity.countDocuments({});
    const commodity = await Commodity.create({
      slug: parsed.data.slug,
      order: count,
      visible: false,
      draft: { category: parsed.data.category, specifications: parsed.data.specifications },
    });

    await recordActivity({ userId: req.user!.id, userEmail: req.user!.email, action: "commodity_created", target: commodity.slug });
    res.status(201).json({ commodity });
  } catch (err) {
    next(err);
  }
});

commoditiesRouter.patch("/commodities/:id", ...guard, async (req, res, next) => {
  try {
    const commodity = await Commodity.findById(req.params.id);
    if (!commodity) {
      res.status(404).json({ error: { code: "NOT_FOUND", message: "No such commodity.", requestId: req.id } });
      return;
    }

    if (req.body.visible !== undefined) {
      commodity.visible = Boolean(req.body.visible);
    }
    if (req.body.category !== undefined || req.body.specifications !== undefined) {
      const parsed = commodityContentSchema.safeParse({
        category: req.body.category ?? commodity.draft.category,
        specifications: req.body.specifications ?? commodity.draft.specifications,
      });
      if (!parsed.success) {
        res.status(422).json({ error: { code: "VALIDATION_FAILED", message: "Check the fields.", requestId: req.id } });
        return;
      }
      commodity.draft = parsed.data;
    }

    commodity.revision += 1;
    commodity.updatedBy = req.user!.email;
    commodity.updatedAt = new Date();
    await commodity.save();

    await recordActivity({ userId: req.user!.id, userEmail: req.user!.email, action: "commodity_updated", target: commodity.slug });
    res.status(200).json({ commodity });
  } catch (err) {
    next(err);
  }
});

commoditiesRouter.post("/commodities/reorder", ...guard, async (req, res, next) => {
  try {
    const parsed = reorderCommoditiesSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(422).json({ error: { code: "VALIDATION_FAILED", message: "Check the order.", requestId: req.id } });
      return;
    }
    await Promise.all(
      parsed.data.order.map((id, index) => Commodity.updateOne({ _id: id }, { $set: { order: index } })),
    );
    const commodities = await Commodity.find({}).sort({ order: 1 });
    res.status(200).json({ commodities });
  } catch (err) {
    next(err);
  }
});

commoditiesRouter.post("/commodities/:id/publish", ...guard, async (req, res, next) => {
  try {
    const commodity = await Commodity.findById(req.params.id);
    if (!commodity) {
      res.status(404).json({ error: { code: "NOT_FOUND", message: "No such commodity.", requestId: req.id } });
      return;
    }
    commodity.published = commodity.draft;
    commodity.publishedAt = new Date();
    await commodity.save();

    await recordVersion("commodity", String(commodity._id), commodity.revision, commodity.published, req.user!.email);
    await recordActivity({ userId: req.user!.id, userEmail: req.user!.email, action: "commodity_published", target: commodity.slug });
    await refreshPublicCache("commodities");

    res.status(200).json({ commodity });
  } catch (err) {
    next(err);
  }
});

commoditiesRouter.delete("/commodities/:id", ...adminOnly, async (req, res, next) => {
  try {
    const commodity = await Commodity.findByIdAndDelete(req.params.id);
    if (!commodity) {
      res.status(404).json({ error: { code: "NOT_FOUND", message: "No such commodity.", requestId: req.id } });
      return;
    }
    await recordActivity({ userId: req.user!.id, userEmail: req.user!.email, action: "commodity_deleted", target: commodity.slug });
    await refreshPublicCache("commodities");
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});
