import { Schema, model } from "mongoose";
import { AREA_TO_DESK, type AreaOfInterest } from "@bardahab/shared";

export interface SettingsDoc {
  _id: string;
  companyName: string;
  streetAddress: string | null;
  city: string;
  phone: string | null;
  hours: string;
  mapUrl: string | null;
  desks: { general: string; trading: string; projects: string };
  routing: Record<AreaOfInterest, "general" | "trading" | "projects">;
  submissionLimitPerHour: number;
}

const SETTINGS_ID = "singleton";

const settingsSchema = new Schema<SettingsDoc>({
  _id: { type: String, required: true, default: SETTINGS_ID },
  companyName: { type: String, required: true },
  streetAddress: { type: String, default: null },
  city: { type: String, required: true },
  phone: { type: String, default: null },
  hours: { type: String, required: true },
  mapUrl: { type: String, default: null },
  desks: {
    general: { type: String, required: true },
    trading: { type: String, required: true },
    projects: { type: String, required: true },
  },
  routing: { type: Schema.Types.Mixed, required: true },
  submissionLimitPerHour: { type: Number, required: true, default: 5 },
});

export const Settings = model<SettingsDoc>("Settings", settingsSchema, "settings");

const DEFAULTS: Omit<SettingsDoc, "_id"> = {
  companyName: "Bardahab Mining Corporation",
  streetAddress: null,
  city: "Hargeisa, Somaliland",
  phone: null,
  hours: "Saturday – Thursday, 8:00 AM – 5:00 PM (EAT)",
  mapUrl: null,
  desks: {
    general: "info@bardahab.com",
    trading: "trading@bardahab.com",
    projects: "projects@bardahab.com",
  },
  routing: AREA_TO_DESK,
  submissionLimitPerHour: 5,
};

let cached: SettingsDoc | null = null;
let cachedAt = 0;
const CACHE_MS = 60_000;

/** Seeds the one settings record on first use (CMS-08 lets admins edit it later). */
export async function getSettings(): Promise<SettingsDoc> {
  if (cached && Date.now() - cachedAt < CACHE_MS) return cached;

  const doc = await Settings.findByIdAndUpdate(
    SETTINGS_ID,
    { $setOnInsert: { _id: SETTINGS_ID, ...DEFAULTS } },
    { upsert: true, returnDocument: "after" },
  ).lean();

  cached = doc as SettingsDoc;
  cachedAt = Date.now();
  return cached;
}

export function invalidateSettingsCache(): void {
  cached = null;
  cachedAt = 0;
}
