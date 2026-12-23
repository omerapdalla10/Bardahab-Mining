import { pageMetadata } from "@/lib/content/metadata";
import type { Metadata } from "next";
import { PageView } from "@/components/PageView";
import { getPage } from "@/lib/content/api";
import { ourBusinessPage } from "@/lib/content/pages/index";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("our-business", ourBusinessPage);
  return pageMetadata(page);
}

export default async function OurBusinessPage() {
  const page = await getPage("our-business", ourBusinessPage);
  return <PageView page={page} />;
}
