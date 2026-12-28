import { Suspense } from "react";
import { pageText, type ContactSettings, type Page, type PageSection } from "@bardahab/shared";
import { Container } from "../ui/Container";
import { CommodityList } from "./CommodityList";
import { ContactPanel } from "./ContactPanel";
import { Division } from "./Division";
import { DocumentList } from "./DocumentList";
import { Hero } from "./Hero";
import { InitiativeList } from "./InitiativeList";
import { InquiryForm } from "./InquiryForm";
import { Pillars } from "./Pillars";
import { ProjectList } from "./ProjectList";
import { RichText } from "./RichText";
import { Team } from "./Team";
import { TwoColumn } from "./TwoColumn";
import { ValueList } from "./ValueList";

export function SectionRenderer({
  section,
  contactSettings,
  page,
}: {
  section: PageSection;
  contactSettings: ContactSettings;
  page: Page;
}) {
  const t = pageText(page.slug || "home", page.content);
  switch (section.type) {
    case "hero":
      return <Hero section={section} image={t.image("hero.image")} />;
    case "pillars":
      return <Pillars section={section} text={t} />;
    case "richText":
      return <RichText section={section} />;
    case "twoColumn":
      return <TwoColumn section={section} />;
    case "valueList":
      return <ValueList section={section} />;
    case "division":
      return <Division section={section} />;
    case "commodityList":
      return <CommodityList section={section} />;
    case "initiativeList":
      return <InitiativeList section={section} />;
    case "projectList":
      return <ProjectList section={section} />;
    case "documentList":
      return <DocumentList section={section} />;
    case "contactPanel":
      return <ContactPanel contactSettings={contactSettings} />;
    case "inquiryForm":
      return (
        <section className="bg-ivory py-16">
          <Container className="max-w-3xl">
            <Suspense fallback={null}>
              <InquiryForm content={page.content} />
            </Suspense>
          </Container>
        </section>
      );
    case "team":
      return <Team section={section} />;
    default:
      return null;
  }
}
