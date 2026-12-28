import type { PageSection } from "@bardahab/shared";
import { ListControls } from "../ListControls";
import { EditorField, inputClass, textareaClass } from "./EditorField";

type InitiativeList = Extract<PageSection, { type: "initiativeList" }>;

export function InitiativeListEditor({
  section,
  onChange,
}: {
  section: InitiativeList;
  onChange: (next: InitiativeList) => void;
}) {
  function updateInitiative(index: number, patch: Partial<InitiativeList["initiatives"][number]>) {
    onChange({
      ...section,
      initiatives: section.initiatives.map((n, i) => (i === index ? { ...n, ...patch } : n)),
    });
  }

  return (
    <div className="space-y-3">
      <div className="grid gap-2 sm:grid-cols-2">
        <EditorField label="Heading">
          <input
            value={section.heading}
            onChange={(e) => onChange({ ...section, heading: e.target.value })}
            className={inputClass}
          />
        </EditorField>
        <EditorField label="Badge label (e.g. 'In Development')">
          <input
            value={section.label}
            onChange={(e) => onChange({ ...section, label: e.target.value })}
            className={inputClass}
          />
        </EditorField>
      </div>
      {section.initiatives.map((initiative, i) => (
        <div key={i} className="rounded-sm border border-graphite/15 p-3">
          <EditorField label="Title">
            <input
              value={initiative.title}
              onChange={(e) => updateInitiative(i, { title: e.target.value })}
              className={inputClass}
            />
          </EditorField>
          <div className="mt-2">
            <EditorField label="Body">
              <textarea
                value={initiative.body}
                onChange={(e) => updateInitiative(i, { body: e.target.value })}
                className={textareaClass}
              />
            </EditorField>
          </div>
          <div className="mt-2">
            <ListControls items={section.initiatives} index={i} name="initiative" onChange={(initiatives) => onChange({ ...section, initiatives })} />
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange({ ...section, initiatives: [...section.initiatives, { title: "New initiative", body: "Description" }] })}
        className="admin-btn-secondary"
      >
        + Add initiative
      </button>
    </div>
  );
}
