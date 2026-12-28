import type { PageSection } from "@bardahab/shared";
import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";

export function ProjectList({ section }: { section: Extract<PageSection, { type: "projectList" }> }) {
  if (section.projects.length === 0) return null;

  return (
    <section className="bg-graphite py-12">
      <Container>
        {section.heading && <SectionHeading>{section.heading}</SectionHeading>}
        <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {section.projects.map((project) => (
            <li key={project.title} className="rounded-sm border border-gold/20 p-5">
              {project.mediaUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={project.mediaUrl} alt={project.mediaAlt ?? ""} className="mb-4 h-40 w-full rounded-sm object-cover" />
              )}
              <p className="text-xs font-medium uppercase tracking-wide text-gold">{project.status}</p>
              <h3 className="font-heading mt-1 text-lg font-semibold text-ivory">{project.title}</h3>
              <p className="mt-2 text-ivory">{project.summary}</p>
              <p className="mt-3 text-sm text-ivory/70">{project.date}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
