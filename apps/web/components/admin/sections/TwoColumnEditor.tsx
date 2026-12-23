import type { PageSection } from "@bardahab/shared";
import { EditorField, inputClass, textareaClass } from "./EditorField";

type TwoColumn = Extract<PageSection, { type: "twoColumn" }>;

export function TwoColumnEditor({ section, onChange }: { section: TwoColumn; onChange: (next: TwoColumn) => void }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {(["left", "right"] as const).map((side) => (
        <div key={side} className="rounded-sm border border-graphite/15 p-3">
          <EditorField label={`${side === "left" ? "Left" : "Right"} heading`}>
            <input
              value={section[side].heading}
              onChange={(e) => onChange({ ...section, [side]: { ...section[side], heading: e.target.value } })}
              className={inputClass}
            />
          </EditorField>
          <div className="mt-2">
            <EditorField label="Body">
              <textarea
                value={section[side].body}
                onChange={(e) => onChange({ ...section, [side]: { ...section[side], body: e.target.value } })}
                className={textareaClass}
              />
            </EditorField>
          </div>
        </div>
      ))}
    </div>
  );
}
