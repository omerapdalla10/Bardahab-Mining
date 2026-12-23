import { Schema, model } from "mongoose";

export type ContentType = "page" | "commodity" | "project";

export interface ContentVersionDoc {
  contentType: ContentType;
  contentId: string;
  version: number;
  snapshot: unknown;
  publishedBy: string;
  publishedAt: Date;
}

const contentVersionSchema = new Schema<ContentVersionDoc>({
  contentType: { type: String, enum: ["page", "commodity", "project"], required: true },
  contentId: { type: String, required: true },
  version: { type: Number, required: true },
  snapshot: { type: Schema.Types.Mixed, required: true },
  publishedBy: { type: String, required: true },
  publishedAt: { type: Date, required: true, default: () => new Date() },
});

contentVersionSchema.index({ contentType: 1, contentId: 1, version: -1 });

export const ContentVersion = model<ContentVersionDoc>(
  "ContentVersion",
  contentVersionSchema,
  "pageVersions",
);

const KEEP_VERSIONS = 20;

/** Snapshots the published state and prunes anything past the last 20 (design doc §5; CMS-03 needs at least 10). */
export async function recordVersion(
  contentType: ContentType,
  contentId: string,
  version: number,
  snapshot: unknown,
  publishedBy: string,
): Promise<void> {
  await ContentVersion.create({ contentType, contentId, version, snapshot, publishedBy });

  const excess = await ContentVersion.find({ contentType, contentId })
    .sort({ version: -1 })
    .skip(KEEP_VERSIONS)
    .select("_id");
  if (excess.length > 0) {
    await ContentVersion.deleteMany({ _id: { $in: excess.map((d) => d._id) } });
  }
}
