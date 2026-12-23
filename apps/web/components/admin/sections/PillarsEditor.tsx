import type { PageSection } from "@bardahab/shared";
import { EditorField, inputClass, textareaClass } from "./EditorField";

type Pillars = Extract<PageSection, { type: "pillars" }>;

export function PillarsEditor({ section, onChange }: { section: Pillars; onChange: (next: Pillars) => void }) {
  function updatePillar(index: number, patch: Partial<Pillars["pillars"][number]>) {
    const pillars = section.pillars.map((p, i) => (i === index ? { ...p, ...patch } : p));
    onChange({ ...section, pillars });
  }

  return (
    <div className="space-y-4">
      {section.pillars.map((pillar, i) => (
        <div key={i} className="rounded-sm border border-graphite/15 p-3">
          <EditorField label="Title">
            <input
              value={pillar.title}
              onChange={(e) => updatePillar(i, { title: e.target.value })}
              className={inputClass}
            />
          </EditorField>
          <div className="mt-2">
            <EditorField label="Body">
              <textarea
                value={pillar.body}
                onChange={(e) => updatePillar(i, { body: e.target.value })}
                className={textareaClass}
              />
            </EditorField>
          </div>
        </div>
      ))}
    </div>
  );
}
