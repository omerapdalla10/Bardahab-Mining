import Image from "next/image";
import type { PageSection } from "@bardahab/shared";
import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";

export function Team({ section }: { section: Extract<PageSection, { type: "team" }> }) {
  if (section.members.length === 0) return null;

  return (
    <section className="bg-graphite py-12">
      <Container>
        {section.heading && <SectionHeading>{section.heading}</SectionHeading>}
        <ul className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {section.members.map((member) => (
            <li key={member.name} className="text-center">
              {member.photoUrl && (
                <Image
                  src={member.photoUrl}
                  alt={member.name}
                  width={160}
                  height={160}
                  className="mx-auto rounded-full"
                />
              )}
              <p className="font-heading mt-3 font-semibold text-ivory">{member.name}</p>
              <p className="text-sm text-ivory/70">{member.role}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
