import type { PageSection } from "@bardahab/shared";
import { ListControls } from "../ListControls";
import { EditorField, inputClass, textareaClass } from "./EditorField";

type ValueList = Extract<PageSection, { type: "valueList" }>;

export function ValueListEditor({ section, onChange }: { section: ValueList; onChange: (next: ValueList) => void }) {
  function updateValue(index: number, patch: Partial<ValueList["values"][number]>) {
    onChange({ ...section, values: section.values.map((v, i) => (i === index ? { ...v, ...patch } : v)) });
  }

  return (
    <div className="space-y-3">
      <EditorField label="Section heading (optional)">
        <input
          value={section.heading ?? ""}
          onChange={(e) => onChange({ ...section, heading: e.target.value || undefined })}
          className={inputClass}
        />
      </EditorField>
      {section.values.map((value, i) => (
        <div key={i} className="rounded-sm border border-graphite/15 p-3">
          <EditorField label="Title">
            <input
              value={value.title}
              onChange={(e) => updateValue(i, { title: e.target.value })}
              className={inputClass}
            />
          </EditorField>
          <div className="mt-2">
            <EditorField label="Body">
              <textarea
                value={value.body}
                onChange={(e) => updateValue(i, { body: e.target.value })}
                className={textareaClass}
              />
            </EditorField>
          </div>
          <div className="mt-2">
            <ListControls items={section.values} index={i} name="card" onChange={(values) => onChange({ ...section, values })} />
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange({ ...section, values: [...section.values, { title: "New card", body: "Description" }] })}
        className="admin-btn-secondary"
      >
        + Add card
      </button>
    </div>
  );
}
