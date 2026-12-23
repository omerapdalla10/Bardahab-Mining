import { pageMetadata } from "@/lib/content/metadata";
import type { Metadata } from "next";
import { PageView } from "@/components/PageView";
import { getPage } from "@/lib/content/api";
import { contactPage } from "@/lib/content/pages/index";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("contact", contactPage);
  return pageMetadata(page);
}

export default async function ContactPage() {
  const page = await getPage("contact", contactPage);
  return <PageView page={page} />;
}
