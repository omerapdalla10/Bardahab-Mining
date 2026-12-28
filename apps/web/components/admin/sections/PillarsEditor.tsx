import type { PageSection } from "@bardahab/shared";
import { ListControls } from "../ListControls";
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
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <EditorField label="Link text (optional)">
              <input
                value={pillar.link?.label ?? ""}
                onChange={(e) => updatePillar(i, { link: { label: e.target.value, href: pillar.link?.href ?? "" } })}
                className={inputClass}
              />
            </EditorField>
            <EditorField label="Link address">
              <input
                value={pillar.link?.href ?? ""}
                onChange={(e) =>
                  updatePillar(i, {
                    link: e.target.value ? { label: pillar.link?.label ?? "", href: e.target.value } : undefined,
                  })
                }
                className={inputClass}
              />
            </EditorField>
          </div>
          <div className="mt-2">
            <ListControls items={section.pillars} index={i} name="pillar" onChange={(pillars) => onChange({ ...section, pillars })} />
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange({ ...section, pillars: [...section.pillars, { title: "New pillar", body: "Description" }] })}
        className="admin-btn-secondary"
      >
        + Add pillar
      </button>
    </div>
  );
}
