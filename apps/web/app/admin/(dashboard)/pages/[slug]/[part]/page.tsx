"use client";

import { useParams } from "next/navigation";
import { PageEditor } from "@/components/admin/PageEditor";

/** One part of a page on its own screen: a division of Our Business. */
export default function PagePartEditorPage() {
  const { slug, part } = useParams<{ slug: string; part: string }>();
  return <PageEditor key={`${slug}/${part}`} slug={slug} part={part} />;
}
