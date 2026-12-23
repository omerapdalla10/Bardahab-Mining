"use client";

import { useEffect, useState } from "react";
import type { PageSection } from "@bardahab/shared";
import { apiFetch } from "@/lib/admin/api";
import { EditorField, inputClass } from "./EditorField";

type DocumentListSection = Extract<PageSection, { type: "documentList" }>;

interface MediaRow {
  _id: string;
  kind: "image" | "document";
  title: string;
  url: string;
  bytes: number;
}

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
  const [library, setLibrary] = useState<MediaRow[]>([]);

  useEffect(() => {
    apiFetch<{ media: MediaRow[] }>("/admin/media").then((r) =>
      setLibrary(r.media.filter((m) => m.kind === "document")),
    );
  }, []);

  function addDocument(media: MediaRow) {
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

      {library.length > 0 && (
        <EditorField label="Add a document from the media library">
          <select
            defaultValue=""
            onChange={(e) => {
              const media = library.find((m) => m._id === e.target.value);
              if (media) addDocument(media);
              e.target.value = "";
            }}
            className={inputClass}
          >
            <option value="" disabled>
              Choose a file…
            </option>
            {library.map((m) => (
              <option key={m._id} value={m._id}>
                {m.title}
              </option>
            ))}
          </select>
        </EditorField>
      )}
      {library.length === 0 && (
        <p className="text-sm text-graphite/60">
          No PDFs uploaded yet — add one from the Media screen first.
        </p>
      )}
    </div>
  );
}
