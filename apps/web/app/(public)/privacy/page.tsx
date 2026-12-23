import { pageMetadata } from "@/lib/content/metadata";
import type { Metadata } from "next";
import { PageView } from "@/components/PageView";
import { getPage } from "@/lib/content/api";
import { privacyPage } from "@/lib/content/pages/index";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("privacy", privacyPage);
  return pageMetadata(page);
}

export default async function PrivacyPage() {
  const page = await getPage("privacy", privacyPage);
  return <PageView page={page} />;
}
