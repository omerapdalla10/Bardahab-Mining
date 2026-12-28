"use client";

import { useT } from "../i18n";
import { useState } from "react";
import type { PageSection } from "@bardahab/shared";

export type Project = Extract<PageSection, { type: "projectList" }>["projects"][number];

/** Projects from the admin area, with a filter on their stage (the "status" field). */
export function ProjectFilter({ projects }: { projects: Project[] }) {
  const [chosen, setStage] = useState("");
  const t = useT();
  const stages = [...new Set(projects.map((p) => p.status))];
  const stage = stages.includes(chosen) ? chosen : "";
  const shown = stage ? projects.filter((p) => p.status === stage) : projects;

  if (projects.length === 0) {
    return <p className="mt-4 border-y border-graphite/15 py-4">{t("No projects are published yet.")}</p>;
  }

  return (
    <>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <label className="block text-sm font-medium">
          {t("Filter by stage")}
          <select
            value={stage}
            onChange={(e) => setStage(e.target.value)}
            className="mt-1 block w-56 max-w-full border border-graphite/50 bg-white p-2 font-normal"
          >
            <option value="">{t("All stages")}</option>
            {stages.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <p role="status" className="text-sm">
          {shown.length} {t(shown.length === 1 ? "project" : "projects")}
        </p>
      </div>
      <ul className="mt-3 divide-y divide-graphite/15 border border-graphite/15 bg-white">
        {shown.map((project) => (
          <li key={project.title} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
            {project.mediaUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={project.mediaUrl} alt={project.mediaAlt ?? ""} className="h-20 w-28 shrink-0 object-cover" />
            )}
            <div className="min-w-0 flex-1">
              <h3 className="font-heading font-semibold">{project.title}</h3>
              <p className="text-sm text-graphite/80">{project.summary}</p>
            </div>
            <p className="text-sm font-medium">{project.status}</p>
            <p className="text-sm text-graphite/80">{project.date}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
