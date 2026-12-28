/** Move up, move down and remove buttons, shared by every repeatable list. */
export function ListControls<T>({
  items,
  index,
  name,
  onChange,
}: {
  items: T[];
  index: number;
  /** What one entry is called, for screen readers. */
  name: string;
  onChange: (next: T[]) => void;
}) {
  function move(to: number) {
    const next = [...items];
    [next[index], next[to]] = [next[to], next[index]];
    onChange(next);
  }
  const button = "cursor-pointer rounded-md border border-graphite/20 bg-white px-2 py-1 text-xs disabled:cursor-default disabled:opacity-40";

  return (
    <div className="flex justify-end gap-1">
      <button type="button" className={button} disabled={index === 0} onClick={() => move(index - 1)}>
        ↑<span className="sr-only"> Move {name} {index + 1} up</span>
      </button>
      <button type="button" className={button} disabled={index === items.length - 1} onClick={() => move(index + 1)}>
        ↓<span className="sr-only"> Move {name} {index + 1} down</span>
      </button>
      <button type="button" className={`${button} text-red-700`} onClick={() => onChange(items.filter((_, i) => i !== index))}>
        Remove<span className="sr-only"> {name} {index + 1}</span>
      </button>
    </div>
  );
}
