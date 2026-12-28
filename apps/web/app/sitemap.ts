import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

const PATHS = [
  "",
  "/about",
  "/our-business",
  "/our-business/gold",
  "/our-business/minerals",
  "/our-business/mining-development",
  "/minerals",
  "/operations",
  "/governance",
  "/contact",
  "/privacy",
  "/terms",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PATHS.map((path) => ({ url: `${SITE_URL}${path}` }));
}
