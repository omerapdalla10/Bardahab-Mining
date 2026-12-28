import { T } from "../i18n";
import Link from "next/link";
import { Container } from "../ui/Container";
import { ProjectFilter, type Project } from "./ProjectFilter";

export function RelatedProjects({ projects }: { projects: Project[] }) {
  return (
    <section className="on-navy bg-[#f4f6fa] py-12 text-graphite">
      <Container>
        <h2 className="font-heading text-2xl font-semibold sm:text-3xl"><T>Related projects</T></h2>
        <ProjectFilter projects={projects} />
        <Link href="/operations" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold underline">
          <T>Explore operations</T> <span aria-hidden="true">→</span>
        </Link>
      </Container>
    </section>
  );
}
