import type { ReactNode } from "react";

/*
 * The pieces every loading placeholder is built from. Put the class
 * "skeleton-dark" on a navy area so the shapes stay soft there.
 */

export function Bar({ className = "" }: { className?: string }) {
  return <div className={`skeleton-line rounded ${className}`} />;
}

export function Block({ className = "" }: { className?: string }) {
  return <div className={`skeleton-block rounded-xl ${className}`} />;
}

/** Lines of text: full width, with a shorter last one. */
export function Lines({ count = 3, className = "" }: { count?: number; className?: string }) {
  return (
    <div className={`space-y-3 ${className}`}>
      {Array.from({ length: count }, (_, i) => (
        <Bar key={i} className={`h-4 ${i === count - 1 ? "w-3/5" : "w-full"}`} />
      ))}
    </div>
  );
}

export const times = (count: number, render: (i: number) => ReactNode) => Array.from({ length: count }, (_, i) => render(i));

/** Tells screen readers something is loading; the shapes themselves are hidden from them. */
export function Loading({ label = "Loading", children }: { label?: string; children: ReactNode }) {
  return (
    <div role="status">
      <span className="sr-only">{label}</span>
      <div aria-hidden="true">{children}</div>
    </div>
  );
}
