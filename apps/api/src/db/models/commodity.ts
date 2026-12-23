import { Schema, model } from "mongoose";

export interface CommodityContent {
  category: string;
  specifications: string;
}

export interface CommodityDoc {
  slug: string;
  order: number;
  visible: boolean;
  draft: CommodityContent;
  published: CommodityContent | null;
  revision: number;
  updatedBy: string | null;
  updatedAt: Date;
  publishedAt: Date | null;
}

const commodityContentSchema = new Schema<CommodityContent>(
  {
    category: { type: String, required: true },
    specifications: { type: String, required: true },
  },
  { _id: false },
);

const commoditySchema = new Schema<CommodityDoc>({
  slug: { type: String, required: true, unique: true },
  order: { type: Number, required: true, default: 0 },
  visible: { type: Boolean, required: true, default: true },
  draft: { type: commodityContentSchema, required: true },
  published: { type: commodityContentSchema, default: null },
  revision: { type: Number, required: true, default: 0 },
  updatedBy: { type: String, default: null },
  updatedAt: { type: Date, required: true, default: () => new Date() },
  publishedAt: { type: Date, default: null },
});

commoditySchema.index({ visible: 1, order: 1 });

export const Commodity = model<CommodityDoc>("Commodity", commoditySchema, "commodities");
