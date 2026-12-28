import { pageMetadata } from "@/lib/content/metadata";
import type { Metadata } from "next";
import { PageView } from "@/components/PageView";
import { getPage, getProjects } from "@/lib/content/api";
import { withProjects } from "@/lib/content/with-projects";
import { operationsPage } from "@/lib/content/pages/index";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("operations", operationsPage);
  return pageMetadata(page);
}

export default async function OperationsPage() {
  const [page, projects] = await Promise.all([getPage("operations", operationsPage), getProjects()]);
  return <PageView page={withProjects(page, projects)} />;
}
