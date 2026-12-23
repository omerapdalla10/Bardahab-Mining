import type { PageSection } from "@bardahab/shared";
import { EditorField, inputClass, textareaClass } from "./EditorField";

type Hero = Extract<PageSection, { type: "hero" }>;

export function HeroEditor({ section, onChange }: { section: Hero; onChange: (next: Hero) => void }) {
  return (
    <div className="space-y-3">
      <EditorField label="Headline">
        <input
          value={section.headline}
          onChange={(e) => onChange({ ...section, headline: e.target.value })}
          className={inputClass}
        />
      </EditorField>
      <EditorField label="Introduction">
        <textarea
          value={section.intro}
          onChange={(e) => onChange({ ...section, intro: e.target.value })}
          className={textareaClass}
        />
      </EditorField>
      <div className="grid gap-3 sm:grid-cols-2">
        <EditorField label="Primary button label">
          <input
            value={section.primaryCta.label}
            onChange={(e) => onChange({ ...section, primaryCta: { ...section.primaryCta, label: e.target.value } })}
            className={inputClass}
          />
        </EditorField>
        <EditorField label="Primary button link">
          <input
            value={section.primaryCta.href}
            onChange={(e) => onChange({ ...section, primaryCta: { ...section.primaryCta, href: e.target.value } })}
            className={inputClass}
          />
        </EditorField>
        <EditorField label="Secondary button label">
          <input
            value={section.secondaryCta.label}
            onChange={(e) =>
              onChange({ ...section, secondaryCta: { ...section.secondaryCta, label: e.target.value } })
            }
            className={inputClass}
          />
        </EditorField>
        <EditorField label="Secondary button link">
          <input
            value={section.secondaryCta.href}
            onChange={(e) =>
              onChange({ ...section, secondaryCta: { ...section.secondaryCta, href: e.target.value } })
            }
            className={inputClass}
          />
        </EditorField>
      </div>
    </div>
  );
}
