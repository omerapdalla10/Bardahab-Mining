"use client";

import { useT } from "../i18n";
import Link from "next/link";
import { useState } from "react";
import { inquiryHref } from "./inquiry-href";

export type Mineral = { name: string; category: string; form: string };

const field = "mt-1 block w-full border border-graphite/50 bg-white p-2 font-normal";

/** The table of minerals with a name search and a category filter. */
export function MineralDirectory({ minerals, categories }: { minerals: Mineral[]; categories: string[] }) {
  const [search, setSearch] = useState("");
  const [chosen, setCategory] = useState("");
  const t = useT();
  // A language change renames the categories, which drops the old choice.
  const category = categories.includes(chosen) ? chosen : "";
  const query = search.trim().toLowerCase();
  const shown = minerals.filter(
    (m) => (!category || m.category === category) && m.name.toLowerCase().includes(query),
  );

  return (
    <>
      <div className="mt-5 grid gap-4 bg-[#f4f6fa] p-4 text-sm font-medium text-graphite sm:grid-cols-2">
        <label className="block">
          {t("Search by mineral name")}
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("e.g. copper")}
            className={field}
          />
        </label>
        <label className="block">
          {t("Category")}
          <select value={category} onChange={(e) => setCategory(e.target.value)} className={field}>
            <option value="">{t("All categories")}</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p role="status" className="mt-4 text-sm text-ivory/85">
        {shown.length} {t(shown.length === 1 ? "mineral found" : "minerals found")}
      </p>

      {/* MIN-02: no sideways scrolling, so each row stacks on a narrow screen. */}
      {shown.length > 0 && (
        <table className="mt-3 block w-full border-collapse text-left text-sm text-graphite md:table">
          <thead className="sr-only md:not-sr-only md:table-header-group">
            <tr className="border-b-2 border-gold bg-[#08182f] text-ivory">
              {["Mineral", "Category", "Form supplied"].map((h) => (
                <th key={h} scope="col" className="p-3 font-semibold">
                  {t(h)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="block md:table-row-group">
            {shown.map((mineral) => (
              <tr
                key={mineral.name}
                className="block border-b border-graphite/15 bg-white p-3 even:bg-[#f4f6fa] md:table-row md:p-0"
              >
                <td className="block md:table-cell md:p-3">
                  <Link
                    href={inquiryHref(mineral.category)}
                    className="inline-block py-1 font-semibold underline decoration-gold decoration-2 underline-offset-4"
                  >
                    {mineral.name}
                    <span className="sr-only">: {t("Inquire")}</span> <span aria-hidden="true">↗</span>
                  </Link>
                </td>
                <td className="block md:table-cell md:p-3">{mineral.category}</td>
                <td className="block md:table-cell md:p-3">{mineral.form}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
