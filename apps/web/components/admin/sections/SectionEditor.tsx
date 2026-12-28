import type { PageSection } from "@bardahab/shared";
import { DivisionEditor } from "./DivisionEditor";
import { DocumentListEditor } from "./DocumentListEditor";
import { HeroEditor } from "./HeroEditor";
import { InitiativeListEditor } from "./InitiativeListEditor";
import { PillarsEditor } from "./PillarsEditor";
import { RichTextEditor } from "./RichTextEditor";
import { TeamEditor } from "./TeamEditor";
import { TwoColumnEditor } from "./TwoColumnEditor";
import { ValueListEditor } from "./ValueListEditor";

export const SECTION_LABELS: Record<PageSection["type"], string> = {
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
  onlyDivision,
  controls,
}: {
  section: PageSection;
  onChange: (next: PageSection) => void;
  onlyDivision?: string;
  /** Move and remove buttons, where the section allows it. */
  controls?: React.ReactNode;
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
        return <DivisionEditor section={section} onChange={onChange} only={onlyDivision} />;
      case "initiativeList":
        return <InitiativeListEditor section={section} onChange={onChange} />;
      case "documentList":
        return <DocumentListEditor section={section} onChange={onChange} />;
      case "commodityList":
        return (
          <p className="text-sm text-graphite/60">
            The mineral categories are managed on the Minerals screen.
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
        return <p className="text-sm text-graphite/60">Projects are managed on the Projects screen.</p>;
      case "team":
        return <TeamEditor section={section} onChange={onChange} />;
      default:
        return null;
    }
  })();

  return (
    <details className="admin-card p-4">
      <summary className="cursor-pointer font-semibold">
        {SECTION_LABELS[section.type]}
        {"heading" in section && section.heading ? (
          <span className="ml-2 font-normal text-graphite/70">{section.heading}</span>
        ) : null}
      </summary>
      {controls && <div className="mt-3">{controls}</div>}
      <div className="mt-3">{body}</div>
    </details>
  );
}
