import { pageMetadata } from "@/lib/content/metadata";
import type { Metadata } from "next";
import { OrganizationData } from "@/components/OrganizationData";
import { PageView } from "@/components/PageView";
import { getPage } from "@/lib/content/api";
import { homePage } from "@/lib/content/pages/index";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("home", homePage);
  return pageMetadata(page, { absoluteTitle: true });
}

export default async function HomePage() {
  const page = await getPage("home", homePage);
  return (
    <>
      <OrganizationData />
      <PageView page={page} />
    </>
  );
}
