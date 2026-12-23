import { Router } from "express";
import multer from "multer";
import { fileTypeFromBuffer } from "file-type";
import { updateMediaSchema } from "@bardahab/shared";
import { Media } from "../../db/models/media.js";
import { recordActivity } from "../../db/models/activity-log.js";
import { requireRole, requireSession } from "../../middleware/auth.js";
import { resizeImage } from "../../lib/image.js";
import { getStorageProvider, newMediaKey } from "../../lib/storage.js";

export const mediaRouter = Router();
const guard = [requireSession, requireRole("editor", "administrator")] as const;
const adminOnly = [requireSession, requireRole("administrator")] as const;

// SEC threat table: JPEG, PNG, WebP and PDF only, checked by content, 10 MB limit.
const ALLOWED_TYPES: Record<string, "image" | "document"> = {
  "image/jpeg": "image",
  "image/png": "image",
  "image/webp": "image",
  "application/pdf": "document",
};

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

mediaRouter.get("/media", ...guard, async (_req, res, next) => {
  try {
    const media = await Media.find({}).sort({ uploadedAt: -1 });
    res.status(200).json({ media });
  } catch (err) {
    next(err);
  }
});

mediaRouter.post("/media", ...guard, upload.single("file"), async (req, res, next) => {
  try {
    const file = req.file;
    if (!file) {
      res.status(422).json({ error: { code: "VALIDATION_FAILED", message: "No file uploaded.", requestId: req.id } });
      return;
    }

    const detected = await fileTypeFromBuffer(file.buffer);
    const mime = detected?.mime ?? (file.mimetype === "application/pdf" ? "application/pdf" : undefined);
    const kind = mime ? ALLOWED_TYPES[mime] : undefined;
    if (!kind) {
      res.status(422).json({
        error: { code: "UNSUPPORTED_TYPE", message: "Only JPEG, PNG, WebP and PDF files are accepted.", requestId: req.id },
      });
      return;
    }

    // CMS-04: a text description is required for every upload.
    const altText = typeof req.body.altText === "string" ? req.body.altText.trim() : "";
    if (kind === "image" && !altText) {
      res.status(422).json({ error: { code: "VALIDATION_FAILED", message: "A text description is required.", requestId: req.id } });
      return;
    }

    const storage = getStorageProvider();
    const sizes: { width: number; storageKey: string; url: string }[] = [];
    let primaryUrl: string;
    let primaryKey: string;

    if (kind === "image") {
      const resized = await resizeImage(file.buffer);
      for (const { width, buffer } of resized) {
        const key = newMediaKey("webp");
        const url = await storage.put(key, buffer, "image/webp");
        sizes.push({ width, storageKey: key, url });
      }
      const largest = sizes[sizes.length - 1];
      primaryUrl = largest.url;
      primaryKey = largest.storageKey;
    } else {
      primaryKey = newMediaKey("pdf");
      primaryUrl = await storage.put(primaryKey, file.buffer, "application/pdf");
    }

    const media = await Media.create({
      kind,
      storageKey: primaryKey,
      url: primaryUrl,
      sizes,
      bytes: file.size,
      altText: altText || null,
      title: (req.body.title as string | undefined)?.trim() || file.originalname,
      uploadedBy: req.user!.email,
    });

    await recordActivity({ userId: req.user!.id, userEmail: req.user!.email, action: "media_uploaded", target: media.title });
    res.status(201).json({ media });
  } catch (err) {
    next(err);
  }
});

mediaRouter.patch("/media/:id", ...guard, async (req, res, next) => {
  try {
    const parsed = updateMediaSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(422).json({ error: { code: "VALIDATION_FAILED", message: "Check the fields.", requestId: req.id } });
      return;
    }
    const media = await Media.findById(req.params.id);
    if (!media) {
      res.status(404).json({ error: { code: "NOT_FOUND", message: "No such file.", requestId: req.id } });
      return;
    }
    if (parsed.data.altText !== undefined) media.altText = parsed.data.altText;
    if (parsed.data.title !== undefined) media.title = parsed.data.title;
    await media.save();
    res.status(200).json({ media });
  } catch (err) {
    next(err);
  }
});

mediaRouter.delete("/media/:id", ...adminOnly, async (req, res, next) => {
  try {
    const media = await Media.findByIdAndDelete(req.params.id);
    if (!media) {
      res.status(404).json({ error: { code: "NOT_FOUND", message: "No such file.", requestId: req.id } });
      return;
    }
    const storage = getStorageProvider();
    await Promise.all([
      storage.remove(media.storageKey),
      ...media.sizes.map((s) => storage.remove(s.storageKey)),
    ]);
    await recordActivity({ userId: req.user!.id, userEmail: req.user!.email, action: "media_deleted", target: media.title });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});
