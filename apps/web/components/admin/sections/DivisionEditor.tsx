import type { PageSection } from "@bardahab/shared";
import { AREA_LABELS } from "@bardahab/shared";
import { EditorField, inputClass, textareaClass } from "./EditorField";

type Division = Extract<PageSection, { type: "division" }>;
type DivisionInquiryArea = Division["divisions"][number]["inquiryArea"];

const INQUIRY_AREAS: DivisionInquiryArea[] = ["gold-supply", "offtake", "partnership"];

export function DivisionEditor({
  section,
  onChange,
  only,
}: {
  section: Division;
  onChange: (next: Division) => void;
  /** Show one division, for its own screen. */
  only?: string;
}) {
  function updateDivision(index: number, patch: Partial<Division["divisions"][number]>) {
    onChange({ ...section, divisions: section.divisions.map((d, i) => (i === index ? { ...d, ...patch } : d)) });
  }

  return (
    <div className="space-y-4">
      {section.divisions.map((division, i) => only && division.slug !== only ? null : (
        <div key={division.slug} className="rounded-sm border border-graphite/15 p-3">
          <p className="text-xs text-graphite/70">Page address: /our-business/{division.slug}</p>
          <EditorField label="Title">
            <input
              value={division.title}
              onChange={(e) => updateDivision(i, { title: e.target.value })}
              className={inputClass}
            />
          </EditorField>
          <div className="mt-2">
            <EditorField label="Body">
              <textarea
                value={division.body}
                onChange={(e) => updateDivision(i, { body: e.target.value })}
                className={textareaClass}
              />
            </EditorField>
          </div>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <EditorField label="Note badge (optional, e.g. 'In Development')">
              <input
                value={division.note ?? ""}
                onChange={(e) => updateDivision(i, { note: e.target.value || undefined })}
                className={inputClass}
              />
            </EditorField>
            <EditorField label="Inquiry area">
              <select
                value={division.inquiryArea}
                onChange={(e) => updateDivision(i, { inquiryArea: e.target.value as DivisionInquiryArea })}
                className={inputClass}
              >
                {INQUIRY_AREAS.map((a) => (
                  <option key={a} value={a}>
                    {AREA_LABELS[a]}
                  </option>
                ))}
              </select>
            </EditorField>
          </div>
        </div>
      ))}
    </div>
  );
}
