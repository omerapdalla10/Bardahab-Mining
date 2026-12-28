import { Router } from "express";
import { Page } from "../db/models/page.js";
import { Commodity } from "../db/models/commodity.js";
import { Project } from "../db/models/project.js";
import { Media } from "../db/models/media.js";
import { getSettings } from "../db/models/settings.js";

export const publicContentRouter = Router();

// Public endpoints read only published content — a draft can never leak
// (design doc §5).
publicContentRouter.get("/pages/:slug", async (req, res, next) => {
  try {
    const page = await Page.findOne({ slug: req.params.slug, locale: "en" }, { published: 1, menuLabel: 1, slug: 1 });
    if (!page || !page.published) {
      res.status(404).json({ error: { code: "NOT_FOUND", message: "No such page.", requestId: req.id } });
      return;
    }
    res.status(200).json({
      // The site map's home page uses "" as its slug (SITE_NAV, design doc
      // §2.3); "home" is only the DB/route key.
      slug: page.slug === "home" ? "" : page.slug,
      menuLabel: page.menuLabel,
      seoTitle: page.published.seoTitle,
      seoDescription: page.published.seoDescription,
      socialImage: page.published.socialImage,
      sections: page.published.sections,
      content: page.published.content,
    });
  } catch (err) {
    next(err);
  }
});

publicContentRouter.get("/commodities", async (_req, res, next) => {
  try {
    const commodities = await Commodity.find({ visible: true, published: { $ne: null } }).sort({ order: 1 });
    res.status(200).json({
      commodities: commodities.map((c) => ({
        slug: c.slug,
        order: c.order,
        category: c.published!.category,
        specifications: c.published!.specifications,
      })),
    });
  } catch (err) {
    next(err);
  }
});

publicContentRouter.get("/projects", async (_req, res, next) => {
  try {
    const projects = await Project.find({ published: { $ne: null } }).sort({ "published.date": -1 });
    const media = await Media.find({ _id: { $in: projects.map((p) => p.published!.mediaId).filter(Boolean) } });
    const images = new Map(media.map((m) => [String(m._id), m]));
    res.status(200).json({
      projects: projects.map((p) => ({
        id: p._id,
        title: p.published!.title,
        status: p.published!.status,
        summary: p.published!.summary,
        date: p.published!.date,
        mediaUrl: images.get(p.published!.mediaId ?? "")?.url,
        mediaAlt: images.get(p.published!.mediaId ?? "")?.altText ?? undefined,
      })),
    });
  } catch (err) {
    next(err);
  }
});

publicContentRouter.get("/settings/contact", async (_req, res, next) => {
  try {
    const settings = await getSettings();
    res.status(200).json({
      companyName: settings.companyName,
      streetAddress: settings.streetAddress,
      city: settings.city,
      phone: settings.phone,
      hours: settings.hours,
      mapUrl: settings.mapUrl,
      desks: settings.desks,
    });
  } catch (err) {
    next(err);
  }
});
