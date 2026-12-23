import { Schema, model } from "mongoose";

export interface MediaSize {
  width: number;
  storageKey: string;
  url: string;
}

export interface MediaDoc {
  kind: "image" | "document";
  storageKey: string;
  url: string;
  sizes: MediaSize[];
  bytes: number;
  altText: string | null;
  title: string;
  uploadedBy: string;
  uploadedAt: Date;
}

const mediaSizeSchema = new Schema<MediaSize>(
  {
    width: { type: Number, required: true },
    storageKey: { type: String, required: true },
    url: { type: String, required: true },
  },
  { _id: false },
);

const mediaSchema = new Schema<MediaDoc>({
  kind: { type: String, enum: ["image", "document"], required: true },
  storageKey: { type: String, required: true },
  url: { type: String, required: true },
  sizes: { type: [mediaSizeSchema], default: [] },
  bytes: { type: Number, required: true },
  altText: { type: String, default: null },
  title: { type: String, required: true },
  uploadedBy: { type: String, required: true },
  uploadedAt: { type: Date, required: true, default: () => new Date() },
});

mediaSchema.index({ uploadedAt: -1 });

export const Media = model<MediaDoc>("Media", mediaSchema, "media");
