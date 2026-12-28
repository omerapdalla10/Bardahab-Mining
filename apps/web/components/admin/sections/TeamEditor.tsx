import type { PageSection } from "@bardahab/shared";
import { ListControls } from "../ListControls";
import { MediaPicker } from "../MediaPicker";
import { EditorField, inputClass } from "./EditorField";

type Team = Extract<PageSection, { type: "team" }>;

export function TeamEditor({ section, onChange }: { section: Team; onChange: (next: Team) => void }) {
  const setMembers = (members: Team["members"]) => onChange({ ...section, members });
  const update = (index: number, patch: Partial<Team["members"][number]>) =>
    setMembers(section.members.map((m, i) => (i === index ? { ...m, ...patch } : m)));

  return (
    <div className="space-y-3">
      <EditorField label="Section heading (optional)">
        <input
          value={section.heading ?? ""}
          onChange={(e) => onChange({ ...section, heading: e.target.value || undefined })}
          className={inputClass}
        />
      </EditorField>
      {section.members.map((member, i) => (
        <div key={i} className="space-y-2 rounded-md border border-graphite/15 p-3">
          <div className="grid gap-2 sm:grid-cols-2">
            <EditorField label="Name">
              <input value={member.name} onChange={(e) => update(i, { name: e.target.value })} className={inputClass} />
            </EditorField>
            <EditorField label="Role">
              <input value={member.role} onChange={(e) => update(i, { role: e.target.value })} className={inputClass} />
            </EditorField>
          </div>
          {member.photoUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={member.photoUrl} alt="" className="h-20 w-20 rounded-full object-cover" />
          )}
          <MediaPicker
            kind="image"
            buttonLabel={member.photoUrl ? "Replace photo" : "Add photo"}
            onSelect={(item) => update(i, { photoUrl: item.url })}
          />
          <ListControls items={section.members} index={i} name="person" onChange={setMembers} />
        </div>
      ))}
      <button type="button" onClick={() => setMembers([...section.members, { name: "New person", role: "Role" }])} className="admin-btn-secondary">
        + Add person
      </button>
    </div>
  );
}
