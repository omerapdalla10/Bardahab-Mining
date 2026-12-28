import { Router } from "express";
import { updatePageDraftSchema } from "@bardahab/shared";
import { Page } from "../../db/models/page.js";
import { ContentVersion, recordVersion } from "../../db/models/content-version.js";
import { recordActivity } from "../../db/models/activity-log.js";
import { requireRole, requireSession } from "../../middleware/auth.js";
import { refreshPublicCache } from "../../lib/cache-refresh.js";

export const pagesRouter = Router();
// Each route declares its own guard (not a blanket router.use()) — several
// admin routers share the "/api/admin" mount, and an unconditional router
// -level middleware would run for every path under that prefix, not just
// this router's own routes.
const guard = [requireSession, requireRole("editor", "administrator")] as const;

/**
 * "site" holds the header and footer. It is not part of the first-time seed, so
 * databases made before it existed get it the first time someone opens it.
 */
async function createSiteSettingsPage() {
  const content = { seoTitle: "Header & footer", seoDescription: "Words and logos shown on every page.", sections: [] };
  await Page.updateOne(
    { slug: "site", locale: "en" },
    { $setOnInsert: { slug: "site", locale: "en", menuLabel: "Header & footer", draft: content, published: null } },
    { upsert: true },
  );
}

pagesRouter.get("/pages", ...guard, async (_req, res, next) => {
  try {
    const pages = await Page.find({}, { draft: 0 }).sort({ slug: 1 });
    res.status(200).json({ pages });
  } catch (err) {
    next(err);
  }
});

pagesRouter.get("/pages/:slug", ...guard, async (req, res, next) => {
  try {
    if (req.params.slug === "site") await createSiteSettingsPage();
    const page = await Page.findOne({ slug: req.params.slug, locale: "en" });
    if (!page) {
      res.status(404).json({ error: { code: "NOT_FOUND", message: "No such page.", requestId: req.id } });
      return;
    }
    res.status(200).json({ page });
  } catch (err) {
    next(err);
  }
});

pagesRouter.patch("/pages/:slug", ...guard, async (req, res, next) => {
  try {
    const parsed = updatePageDraftSchema.safeParse(req.body);
    if (!parsed.success) {
      const where = parsed.error.issues[0]?.path.join(" › ");
      res.status(422).json({
        error: {
          code: "VALIDATION_FAILED",
          message: `Check this field: ${where}. Links must start with "/" or "https://".`,
          requestId: req.id,
        },
      });
      return;
    }

    const page = await Page.findOne({ slug: req.params.slug, locale: "en" });
    if (!page) {
      res.status(404).json({ error: { code: "NOT_FOUND", message: "No such page.", requestId: req.id } });
      return;
    }

    page.draft = parsed.data;
    page.revision += 1;
    page.updatedBy = req.user!.email;
    page.updatedAt = new Date();
    await page.save();

    await recordActivity({ userId: req.user!.id, userEmail: req.user!.email, action: "page_draft_saved", target: page.slug });
    res.status(200).json({ page });
  } catch (err) {
    next(err);
  }
});

pagesRouter.post("/pages/:slug/publish", ...guard, async (req, res, next) => {
  try {
    const page = await Page.findOne({ slug: req.params.slug, locale: "en" });
    if (!page) {
      res.status(404).json({ error: { code: "NOT_FOUND", message: "No such page.", requestId: req.id } });
      return;
    }

    page.published = page.draft;
    page.publishedAt = new Date();
    await page.save();

    await recordVersion("page", String(page._id), page.revision, page.published, req.user!.email);
    await recordActivity({ userId: req.user!.id, userEmail: req.user!.email, action: "page_published", target: page.slug });
    await refreshPublicCache(`page:${page.slug}`);

    res.status(200).json({ page });
  } catch (err) {
    next(err);
  }
});

pagesRouter.get("/pages/:slug/versions", ...guard, async (req, res, next) => {
  try {
    const page = await Page.findOne({ slug: req.params.slug, locale: "en" }, { _id: 1 });
    if (!page) {
      res.status(404).json({ error: { code: "NOT_FOUND", message: "No such page.", requestId: req.id } });
      return;
    }
    const versions = await ContentVersion.find({ contentType: "page", contentId: String(page._id) })
      .sort({ version: -1 })
      .limit(20);
    res.status(200).json({ versions });
  } catch (err) {
    next(err);
  }
});

pagesRouter.post("/pages/:slug/restore", ...guard, async (req, res, next) => {
  try {
    const version = Number(req.body?.version);
    const page = await Page.findOne({ slug: req.params.slug, locale: "en" });
    if (!page) {
      res.status(404).json({ error: { code: "NOT_FOUND", message: "No such page.", requestId: req.id } });
      return;
    }

    const snapshot = await ContentVersion.findOne({
      contentType: "page",
      contentId: String(page._id),
      version,
    });
    if (!snapshot) {
      res.status(404).json({ error: { code: "NOT_FOUND", message: "No such version.", requestId: req.id } });
      return;
    }

    page.draft = snapshot.snapshot as typeof page.draft;
    page.revision += 1;
    page.updatedBy = req.user!.email;
    page.updatedAt = new Date();
    await page.save();

    await recordActivity({ userId: req.user!.id, userEmail: req.user!.email, action: "page_restored", target: page.slug });
    res.status(200).json({ page });
  } catch (err) {
    next(err);
  }
});
