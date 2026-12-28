export function EditorField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-graphite/80">{label}</span>
      {children}
    </label>
  );
}

export const inputClass =
  "w-full admin-field";
export const textareaClass = `${inputClass} min-h-20`;
