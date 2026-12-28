import { T } from "../i18n";
import type { PageSection } from "@bardahab/shared";
import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";

export function DocumentList({
  section,
}: {
  section: Extract<PageSection, { type: "documentList" }>;
}) {
  if (section.documents.length === 0) return null;

  return (
    <section className="bg-ivory py-12">
      <Container>
        {section.heading && <SectionHeading tone="onIvory">{section.heading}</SectionHeading>}
        <ul className="mt-6 space-y-3">
          {section.documents.map((doc) => (
            <li key={doc.href} className="flex items-center justify-between border-b border-gold/30 pb-3">
              <div>
                <p className="font-medium text-graphite">{doc.title}</p>
                <p className="text-sm text-graphite/70">
                  {doc.date} &middot; {doc.fileSizeLabel}
                </p>
              </div>
              <a href={doc.href} className="font-medium text-graphite underline">
                <T>Download</T>
              </a>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
