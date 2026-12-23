import { Router } from "express";
import { projectContentSchema } from "@bardahab/shared";
import { Project } from "../../db/models/project.js";
import { recordActivity } from "../../db/models/activity-log.js";
import { requireRole, requireSession } from "../../middleware/auth.js";
import { refreshPublicCache } from "../../lib/cache-refresh.js";

export const projectsRouter = Router();
const guard = [requireSession, requireRole("editor", "administrator")] as const;
const adminOnly = [requireSession, requireRole("administrator")] as const;

projectsRouter.get("/projects", ...guard, async (_req, res, next) => {
  try {
    const projects = await Project.find({}).sort({ "draft.date": -1 });
    res.status(200).json({ projects });
  } catch (err) {
    next(err);
  }
});

projectsRouter.post("/projects", ...guard, async (req, res, next) => {
  try {
    const parsed = projectContentSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(422).json({ error: { code: "VALIDATION_FAILED", message: "Check the fields.", requestId: req.id } });
      return;
    }
    const project = await Project.create({ draft: parsed.data });
    await recordActivity({ userId: req.user!.id, userEmail: req.user!.email, action: "project_created", target: String(project._id) });
    res.status(201).json({ project });
  } catch (err) {
    next(err);
  }
});

projectsRouter.patch("/projects/:id", ...guard, async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      res.status(404).json({ error: { code: "NOT_FOUND", message: "No such project.", requestId: req.id } });
      return;
    }
    const parsed = projectContentSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(422).json({ error: { code: "VALIDATION_FAILED", message: "Check the fields.", requestId: req.id } });
      return;
    }
    project.draft = { ...project.draft, ...parsed.data };
    project.revision += 1;
    project.updatedBy = req.user!.email;
    project.updatedAt = new Date();
    await project.save();

    await recordActivity({ userId: req.user!.id, userEmail: req.user!.email, action: "project_updated", target: String(project._id) });
    res.status(200).json({ project });
  } catch (err) {
    next(err);
  }
});

projectsRouter.post("/projects/:id/publish", ...guard, async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      res.status(404).json({ error: { code: "NOT_FOUND", message: "No such project.", requestId: req.id } });
      return;
    }
    project.published = project.draft;
    project.publishedAt = new Date();
    await project.save();

    await recordActivity({ userId: req.user!.id, userEmail: req.user!.email, action: "project_published", target: String(project._id) });
    await refreshPublicCache("projects");

    res.status(200).json({ project });
  } catch (err) {
    next(err);
  }
});

projectsRouter.delete("/projects/:id", ...adminOnly, async (req, res, next) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) {
      res.status(404).json({ error: { code: "NOT_FOUND", message: "No such project.", requestId: req.id } });
      return;
    }
    await recordActivity({ userId: req.user!.id, userEmail: req.user!.email, action: "project_deleted", target: String(project._id) });
    await refreshPublicCache("projects");
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});
