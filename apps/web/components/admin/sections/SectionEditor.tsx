import type { PageSection } from "@bardahab/shared";
import { DivisionEditor } from "./DivisionEditor";
import { DocumentListEditor } from "./DocumentListEditor";
import { HeroEditor } from "./HeroEditor";
import { InitiativeListEditor } from "./InitiativeListEditor";
import { PillarsEditor } from "./PillarsEditor";
import { RichTextEditor } from "./RichTextEditor";
import { TwoColumnEditor } from "./TwoColumnEditor";
import { ValueListEditor } from "./ValueListEditor";

const SECTION_LABELS: Record<PageSection["type"], string> = {
  hero: "Hero",
  pillars: "Value Pillars",
  richText: "Text",
  twoColumn: "Two Columns",
  valueList: "Value List",
  division: "Divisions",
  commodityList: "Commodity List",
  initiativeList: "Initiative List",
  projectList: "Project List",
  documentList: "Documents",
  contactPanel: "Contact Details",
  inquiryForm: "Inquiry Form",
  team: "Team",
};

export function SectionEditor({
  section,
  onChange,
}: {
  section: PageSection;
  onChange: (next: PageSection) => void;
}) {
  const body = (() => {
    switch (section.type) {
      case "hero":
        return <HeroEditor section={section} onChange={onChange} />;
      case "pillars":
        return <PillarsEditor section={section} onChange={onChange} />;
      case "richText":
        return <RichTextEditor section={section} onChange={onChange} />;
      case "twoColumn":
        return <TwoColumnEditor section={section} onChange={onChange} />;
      case "valueList":
        return <ValueListEditor section={section} onChange={onChange} />;
      case "division":
        return <DivisionEditor section={section} onChange={onChange} />;
      case "initiativeList":
        return <InitiativeListEditor section={section} onChange={onChange} />;
      case "documentList":
        return <DocumentListEditor section={section} onChange={onChange} />;
      case "commodityList":
        return (
          <p className="text-sm text-graphite/60">
            The commodity list is managed on the Commodities screen, not here.
          </p>
        );
      case "contactPanel":
        return (
          <p className="text-sm text-graphite/60">
            Address, hours and desk emails are managed on the Settings screen.
          </p>
        );
      case "inquiryForm":
        return <p className="text-sm text-graphite/60">The inquiry form itself is not editable here.</p>;
      case "projectList":
      case "team":
        return (
          <p className="text-sm text-graphite/60">
            This section has no entries yet. Managing it isn&apos;t available in this screen.
          </p>
        );
      default:
        return null;
    }
  })();

  return (
    <details className="rounded-sm border border-graphite/15 bg-white p-4" open>
      <summary className="cursor-pointer font-medium">{SECTION_LABELS[section.type]}</summary>
      <div className="mt-3">{body}</div>
    </details>
  );
}
