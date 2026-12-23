import { pageMetadata } from "@/lib/content/metadata";
import type { Metadata } from "next";
import { PageView } from "@/components/PageView";
import { getPage } from "@/lib/content/api";
import { aboutPage } from "@/lib/content/pages/index";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("about", aboutPage);
  return pageMetadata(page);
}

export default async function AboutPage() {
  const page = await getPage("about", aboutPage);
  return <PageView page={page} />;
}
