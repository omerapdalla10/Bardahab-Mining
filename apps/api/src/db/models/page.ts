import { Schema, model } from "mongoose";

export interface PageContent {
  seoTitle: string;
  seoDescription: string;
  socialImage?: string;
  // Validated against the shared PageSection schema before it ever reaches
  // here (Zod at the API layer) — stored as Mixed since Mongoose's own
  // typing can't express the discriminated union.
  sections: unknown[];
  // Words and pictures outside the sections (shared/page-fields.ts).
  content?: Record<string, unknown>;
}

export interface PageDoc {
  slug: string;
  menuLabel: string;
  locale: string;
  draft: PageContent;
  published: PageContent | null;
  revision: number;
  updatedBy: string | null;
  updatedAt: Date;
  publishedAt: Date | null;
}

const pageContentSchema = new Schema<PageContent>(
  {
    seoTitle: { type: String, required: true },
    seoDescription: { type: String, required: true },
    socialImage: { type: String },
    sections: { type: [Schema.Types.Mixed], required: true, default: [] },
    content: { type: Schema.Types.Mixed },
  },
  { _id: false },
);

const pageSchema = new Schema<PageDoc>({
  slug: { type: String, required: true },
  menuLabel: { type: String, required: true },
  locale: { type: String, required: true, default: "en" },
  draft: { type: pageContentSchema, required: true },
  published: { type: pageContentSchema, default: null },
  revision: { type: Number, required: true, default: 0 },
  updatedBy: { type: String, default: null },
  updatedAt: { type: Date, required: true, default: () => new Date() },
  publishedAt: { type: Date, default: null },
});

pageSchema.index({ slug: 1, locale: 1 }, { unique: true });

export const Page = model<PageDoc>("Page", pageSchema, "pages");
