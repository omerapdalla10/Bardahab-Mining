"use client";

import type { PageSection } from "@bardahab/shared";
import { MediaPicker, type MediaItem } from "../MediaPicker";
import { EditorField, inputClass } from "./EditorField";

type DocumentListSection = Extract<PageSection, { type: "documentList" }>;

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function DocumentListEditor({
  section,
  onChange,
}: {
  section: DocumentListSection;
  onChange: (next: DocumentListSection) => void;
}) {
  function addDocument(media: MediaItem) {
    onChange({
      ...section,
      documents: [
        ...section.documents,
        { title: media.title, date: new Date().toISOString().slice(0, 10), fileSizeLabel: formatSize(media.bytes), href: media.url },
      ],
    });
  }

  function updateDocument(index: number, patch: Partial<DocumentListSection["documents"][number]>) {
    onChange({ ...section, documents: section.documents.map((d, i) => (i === index ? { ...d, ...patch } : d)) });
  }

  function removeDocument(index: number) {
    onChange({ ...section, documents: section.documents.filter((_, i) => i !== index) });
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

      {section.documents.map((doc, i) => (
        <div key={i} className="grid items-end gap-2 rounded-sm border border-graphite/15 p-3 sm:grid-cols-4">
          <EditorField label="Title">
            <input value={doc.title} onChange={(e) => updateDocument(i, { title: e.target.value })} className={inputClass} />
          </EditorField>
          <EditorField label="Date">
            <input
              type="date"
              value={doc.date}
              onChange={(e) => updateDocument(i, { date: e.target.value })}
              className={inputClass}
            />
          </EditorField>
          <p className="text-sm text-graphite/60">{doc.fileSizeLabel}</p>
          <button type="button" onClick={() => removeDocument(i)} className="text-sm text-red-700 underline">
            Remove
          </button>
        </div>
      ))}

      <MediaPicker kind="document" buttonLabel="+ Add a PDF" onSelect={addDocument} />
    </div>
  );
}
