import { pageMetadata } from "@/lib/content/metadata";
import type { Metadata } from "next";
import { PageView } from "@/components/PageView";
import { getPage } from "@/lib/content/api";
import { termsPage } from "@/lib/content/pages/index";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("terms", termsPage);
  return pageMetadata(page);
}

export default async function TermsPage() {
  const page = await getPage("terms", termsPage);
  return <PageView page={page} />;
}
