import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { connectDb } from "../db/connection.js";
import { Page, type PageContent } from "../db/models/page.js";
import { Commodity } from "../db/models/commodity.js";
import { Settings } from "../db/models/settings.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, "seed-data");

interface SeedPage {
  slug: string;
  menuLabel: string;
  seoTitle: string;
  seoDescription: string;
  sections: unknown[];
}

interface SeedCommodity {
  slug: string;
  category: string;
  specifications: string;
  order: number;
  visible: boolean;
}

/**
 * One-time migration: loads the Stage 2 static content into the CMS as both
 * draft and published, so switching the public site to read from the
 * database doesn't regress what's already live. Run with:
 *   npx tsx src/scripts/seed-content.ts
 */
async function main() {
  await connectDb(process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/bardahab");

  const pages: SeedPage[] = JSON.parse(readFileSync(path.join(dataDir, "pages.json"), "utf-8"));
  const commodities: SeedCommodity[] = JSON.parse(
    readFileSync(path.join(dataDir, "commodities.json"), "utf-8"),
  );
  const contactSettings = JSON.parse(readFileSync(path.join(dataDir, "contact-settings.json"), "utf-8"));

  const now = new Date();

  for (const p of pages) {
    const content: PageContent = {
      seoTitle: p.seoTitle,
      seoDescription: p.seoDescription,
      sections: p.sections,
    };
    await Page.findOneAndUpdate(
      { slug: p.slug, locale: "en" },
      {
        $setOnInsert: {
          slug: p.slug,
          menuLabel: p.menuLabel,
          locale: "en",
          draft: content,
          published: content,
          revision: 1,
          updatedBy: "seed",
          updatedAt: now,
          publishedAt: now,
        },
      },
      { upsert: true },
    );
  }
  console.log(`Seeded ${pages.length} pages.`);

  for (const c of commodities) {
    const content = { category: c.category, specifications: c.specifications };
    await Commodity.findOneAndUpdate(
      { slug: c.slug },
      {
        $setOnInsert: {
          slug: c.slug,
          order: c.order,
          visible: c.visible,
          draft: content,
          published: content,
          revision: 1,
          updatedBy: "seed",
          updatedAt: now,
          publishedAt: now,
        },
      },
      { upsert: true },
    );
  }
  console.log(`Seeded ${commodities.length} commodities.`);

  await Settings.findByIdAndUpdate(
    "singleton",
    { $setOnInsert: { _id: "singleton", ...contactSettings, submissionLimitPerHour: 5 } },
    { upsert: true },
  );
  console.log("Seeded contact settings.");

  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
