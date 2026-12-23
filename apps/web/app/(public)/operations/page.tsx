import { pageMetadata } from "@/lib/content/metadata";
import type { Metadata } from "next";
import { PageView } from "@/components/PageView";
import { getPage } from "@/lib/content/api";
import { operationsPage } from "@/lib/content/pages/index";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("operations", operationsPage);
  return pageMetadata(page);
}

export default async function OperationsPage() {
  const page = await getPage("operations", operationsPage);
  return <PageView page={page} />;
}
