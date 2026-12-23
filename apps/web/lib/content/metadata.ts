import type { Metadata } from "next";
import type { Page } from "@bardahab/shared";

const DEFAULT_IMAGE = "/brand/logo-on-graphite.jpg";

/** SEO-01: each page's own title, description and sharing image. */
export function pageMetadata(page: Page, options?: { absoluteTitle?: boolean }): Metadata {
  return {
    title: options?.absoluteTitle ? { absolute: page.seoTitle } : page.seoTitle,
    description: page.seoDescription,
    openGraph: {
      type: "website",
      siteName: "Bardahab Mining Corporation",
      title: page.seoTitle,
      description: page.seoDescription,
      images: [page.socialImage || DEFAULT_IMAGE],
    },
  };
}
