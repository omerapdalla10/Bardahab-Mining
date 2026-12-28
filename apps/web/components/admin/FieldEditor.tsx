"use client";

import type { Field, FieldGroup, FieldValue, ImageValue, ListRow, PageContentValues } from "@bardahab/shared";
import { ListControls } from "./ListControls";
import { MediaPicker } from "./MediaPicker";

function ImageInput({ value, onChange }: { value: ImageValue; onChange: (next: ImageValue) => void }) {
  return (
    <div className="space-y-2">
      {value.url ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value.url} alt={value.alt} className="h-32 rounded-md border border-graphite/15 object-cover" />
          <input
            aria-label="Picture description"
            value={value.alt}
            onChange={(e) => onChange({ ...value, alt: e.target.value })}
            placeholder="What the picture shows"
            className="admin-field w-full"
          />
        </>
      ) : (
        <p className="text-sm text-graphite/70">No picture chosen.</p>
      )}
      <div className="flex flex-wrap items-start gap-2">
        <MediaPicker
          kind="image"
          buttonLabel={value.url ? "Replace picture" : "Add picture"}
          onSelect={(item) => onChange({ url: item.url, alt: item.altText ?? "" })}
        />
        {value.url && (
          <button type="button" onClick={() => onChange({ url: "", alt: "" })} className="admin-btn-secondary">
            Remove picture
          </button>
        )}
      </div>
    </div>
  );
}

function ListInput({
  field,
  rows,
  onChange,
}: {
  field: Extract<Field, { type: "list" }>;
  rows: ListRow[];
  onChange: (next: ListRow[]) => void;
}) {
  return (
    <div className="space-y-2">
      {rows.map((row, i) => (
        <div key={i} className="rounded-md border border-graphite/15 p-3">
          <div className="grid gap-2 sm:grid-cols-[repeat(auto-fit,minmax(12rem,1fr))]">
            {field.columns.map((column) => {
              const props = {
                value: row[column.key] ?? "",
                className: "admin-field mt-1 w-full",
                onChange: (e: { target: { value: string } }) =>
                  onChange(rows.map((r, n) => (n === i ? { ...r, [column.key]: e.target.value } : r))),
              };
              return (
                <label key={column.key} className="block text-xs font-medium text-graphite/80">
                  {column.label}
                  {column.type === "textarea" ? <textarea {...props} /> : <input {...props} />}
                  {column.hint && <span className="mt-1 block font-normal">{column.hint}</span>}
                </label>
              );
            })}
          </div>
          <div className="mt-2">
            <ListControls items={rows} index={i} name="row" onChange={onChange} />
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...rows, Object.fromEntries(field.columns.map((c) => [c.key, ""]))])}
        className="admin-btn-secondary"
      >
        + Add row
      </button>
    </div>
  );
}

/** Builds the inputs for one page from the field list in the shared package. */
export function FieldGroups({
  groups,
  content,
  onChange,
}: {
  groups: FieldGroup[];
  content: PageContentValues;
  onChange: (next: PageContentValues) => void;
}) {
  const set = (key: string, value: FieldValue) => onChange({ ...content, [key]: value });
  const reset = (key: string) => onChange(Object.fromEntries(Object.entries(content).filter(([k]) => k !== key)));

  return (
    <>
      {groups.map((group) => (
        <details key={group.title} className="admin-card p-4">
          <summary className="cursor-pointer font-semibold">{group.title}</summary>
          {group.hint && <p className="mt-2 text-sm text-graphite/70">{group.hint}</p>}
          <div className="mt-4 space-y-5">
            {group.fields.map((field) => {
              const value = content[field.key] ?? field.default;
              const id = `field-${field.key}`;
              return (
                <div key={field.key}>
                  <div className="mb-1 flex items-baseline justify-between gap-3">
                    {field.type === "image" || field.type === "list" ? (
                      <p className="text-sm font-medium">{field.label}</p>
                    ) : (
                      <label htmlFor={id} className="text-sm font-medium">
                        {field.label}
                      </label>
                    )}
                    {field.key in content && (
                      <button type="button" onClick={() => reset(field.key)} className="cursor-pointer text-xs underline">
                        Reset to original<span className="sr-only">: {field.label}</span>
                      </button>
                    )}
                  </div>
                  {field.type === "image" ? (
                    <ImageInput value={value as ImageValue} onChange={(next) => set(field.key, next)} />
                  ) : field.type === "list" ? (
                    <ListInput field={field} rows={value as ListRow[]} onChange={(next) => set(field.key, next)} />
                  ) : field.type === "textarea" ? (
                    <textarea id={id} value={value as string} onChange={(e) => set(field.key, e.target.value)} className="admin-field min-h-20 w-full" />
                  ) : (
                    <input id={id} value={value as string} onChange={(e) => set(field.key, e.target.value)} className="admin-field w-full" />
                  )}
                  {field.hint && <p className="mt-1 text-xs text-graphite/70">{field.hint}</p>}
                </div>
              );
            })}
          </div>
        </details>
      ))}
    </>
  );
}
