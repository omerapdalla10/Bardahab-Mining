import { Router } from "express";
import { updateSettingsSchema } from "@bardahab/shared";
import { Settings, getSettings, invalidateSettingsCache } from "../../db/models/settings.js";
import { recordActivity } from "../../db/models/activity-log.js";
import { requireRole, requireSession } from "../../middleware/auth.js";
import { refreshPublicCache } from "../../lib/cache-refresh.js";

export const settingsRouter = Router();
const guard = [requireSession, requireRole("administrator")] as const;

settingsRouter.get("/settings", ...guard, async (_req, res, next) => {
  try {
    const settings = await getSettings();
    res.status(200).json({ settings });
  } catch (err) {
    next(err);
  }
});

settingsRouter.patch("/settings", ...guard, async (req, res, next) => {
  try {
    const parsed = updateSettingsSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(422).json({ error: { code: "VALIDATION_FAILED", message: "Check the fields.", requestId: req.id } });
      return;
    }

    // Ensures the full-default document exists first — otherwise a partial
    // $set on a brand-new deployment's first settings edit would upsert a
    // document missing routing/desks, which the inquiry pipeline requires.
    await getSettings();

    const update: Record<string, unknown> = { ...parsed.data };
    if (parsed.data.desks) {
      for (const [k, v] of Object.entries(parsed.data.desks)) {
        update[`desks.${k}`] = v;
      }
      delete update.desks;
    }
    if (parsed.data.routing) {
      for (const [area, desk] of Object.entries(parsed.data.routing)) {
        update[`routing.${area}`] = desk;
      }
      delete update.routing;
    }

    const settings = await Settings.findByIdAndUpdate("singleton", { $set: update }, { returnDocument: "after" });
    invalidateSettingsCache();

    await recordActivity({ userId: req.user!.id, userEmail: req.user!.email, action: "settings_updated" });
    await refreshPublicCache("contact");
    res.status(200).json({ settings });
  } catch (err) {
    next(err);
  }
});
