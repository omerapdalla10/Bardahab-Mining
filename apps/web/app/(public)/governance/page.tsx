import { pageMetadata } from "@/lib/content/metadata";
import type { Metadata } from "next";
import { PageView } from "@/components/PageView";
import { getPage } from "@/lib/content/api";
import { governancePage } from "@/lib/content/pages/index";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("governance", governancePage);
  return pageMetadata(page);
}

export default async function GovernancePage() {
  const page = await getPage("governance", governancePage);
  return <PageView page={page} />;
}
