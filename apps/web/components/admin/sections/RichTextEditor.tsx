import type { PageSection, RichTextNode } from "@bardahab/shared";
import { EditorField, inputClass, textareaClass } from "./EditorField";

type RichText = Extract<PageSection, { type: "richText" }>;

function emptyNode(type: RichTextNode["type"]): RichTextNode {
  if (type === "list") return { type, items: [""] };
  if (type === "link") return { type, text: "", href: "" };
  if (type === "heading") return { type, level: 3, text: "" };
  return { type, text: "" };
}

function NodeEditor({
  node,
  onChange,
  onRemove,
}: {
  node: RichTextNode;
  onChange: (next: RichTextNode) => void;
  onRemove: () => void;
}) {
  return (
    <div className="rounded-sm border border-graphite/15 p-3">
      <div className="flex items-center justify-between">
        <select
          aria-label="Block type"
          value={node.type}
          onChange={(e) => onChange(emptyNode(e.target.value as RichTextNode["type"]))}
          className="rounded-sm border border-graphite/30 px-2 py-1 text-xs"
        >
          <option value="paragraph">Paragraph</option>
          <option value="heading">Heading</option>
          <option value="list">Bulleted list</option>
          <option value="link">Link</option>
        </select>
        <button type="button" onClick={onRemove} className="text-xs text-red-700 underline">
          Remove
        </button>
      </div>

      <div className="mt-2">
        {node.type === "paragraph" && (
          <textarea
            aria-label="Paragraph text"
            value={node.text ?? ""}
            onChange={(e) => onChange({ ...node, text: e.target.value })}
            className={textareaClass}
          />
        )}
        {node.type === "heading" && (
          <input
            aria-label="Heading text"
            value={node.text ?? ""}
            onChange={(e) => onChange({ ...node, text: e.target.value })}
            className={inputClass}
          />
        )}
        {node.type === "list" && (
          <textarea
            aria-label="List items"
            value={(node.items ?? []).join("\n")}
            onChange={(e) => onChange({ ...node, items: e.target.value.split("\n") })}
            placeholder="One item per line"
            className={textareaClass}
          />
        )}
        {node.type === "link" && (
          <div className="grid gap-2 sm:grid-cols-2">
            <input
              aria-label="Link text"
            value={node.text ?? ""}
              onChange={(e) => onChange({ ...node, text: e.target.value })}
              placeholder="Link text"
              className={inputClass}
            />
            <input
              aria-label="Link address"
            value={node.href ?? ""}
              onChange={(e) => onChange({ ...node, href: e.target.value })}
              placeholder="https://…"
              className={inputClass}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export function RichTextEditor({ section, onChange }: { section: RichText; onChange: (next: RichText) => void }) {
  function updateNode(index: number, next: RichTextNode) {
    onChange({ ...section, body: section.body.map((n, i) => (i === index ? next : n)) });
  }
  function removeNode(index: number) {
    onChange({ ...section, body: section.body.filter((_, i) => i !== index) });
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

      <div className="space-y-2">
        {section.body.map((node, i) => (
          <NodeEditor key={i} node={node} onChange={(next) => updateNode(i, next)} onRemove={() => removeNode(i)} />
        ))}
      </div>

      <button
        type="button"
        onClick={() => onChange({ ...section, body: [...section.body, emptyNode("paragraph")] })}
        className="rounded-sm border border-graphite/30 px-3 py-1 text-sm"
      >
        + Add block
      </button>
    </div>
  );
}
