import { Suspense } from "react";
import type { ContactSettings, PageSection } from "@bardahab/shared";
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
}: {
  section: PageSection;
  contactSettings: ContactSettings;
}) {
  switch (section.type) {
    case "hero":
      return <Hero section={section} />;
    case "pillars":
      return <Pillars section={section} />;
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
        <Suspense fallback={null}>
          <InquiryForm />
        </Suspense>
      );
    case "team":
      return <Team section={section} />;
    default:
      return null;
  }
}
