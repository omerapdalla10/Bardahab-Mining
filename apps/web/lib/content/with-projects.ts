import type { Page, PageSection } from "@bardahab/shared";

type Project = Extract<PageSection, { type: "projectList" }>["projects"][number];

/** OPS-03: project entries are their own collection, shown after the page's sections. */
export function withProjects(page: Page, projects: Project[]): Page {
  if (projects.length === 0) return page;
  const sections: PageSection[] = page.sections.filter((s) => s.type !== "projectList");
  return { ...page, sections: [...sections, { type: "projectList", heading: "Projects", projects }] };
}
