"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/admin/api";

interface PageRow {
  _id: string;
  slug: string;
  menuLabel: string;
  updatedAt: string;
  publishedAt: string | null;
  revision: number;
}

export default function PagesListPage() {
  const [pages, setPages] = useState<PageRow[]>([]);

  useEffect(() => {
    apiFetch<{ pages: PageRow[] }>("/admin/pages").then((r) => setPages(r.pages));
  }, []);

  return (
    <div>
      <h1 className="font-heading text-2xl font-semibold">Pages</h1>
      <div className="mt-4 overflow-x-auto rounded-sm border border-graphite/15 bg-white">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-graphite/15">
              <th className="p-3">Page</th>
              <th className="p-3">Last edited</th>
              <th className="p-3">Published</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {pages.map((p) => (
              <tr key={p._id} className="border-b border-graphite/10">
                <td className="p-3 font-medium">{p.menuLabel}</td>
                <td className="p-3">{new Date(p.updatedAt).toLocaleString()}</td>
                <td className="p-3">{p.publishedAt ? new Date(p.publishedAt).toLocaleString() : "Never"}</td>
                <td className="p-3">
                  <Link href={`/admin/pages/${p.slug}`} className="underline">
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
