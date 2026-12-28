/** Decorative rings echoing the circle in the logo. */
export function Rings({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 400 400" fill="none" stroke="currentColor" className={`pointer-events-none text-gold ${className}`}>
      <circle cx="200" cy="200" r="198" strokeOpacity="0.15" />
      <circle cx="200" cy="200" r="160" strokeOpacity="0.25" />
      <circle cx="200" cy="200" r="122" strokeOpacity="0.45" strokeWidth="2" />
      <circle cx="200" cy="200" r="84" strokeOpacity="0.15" />
    </svg>
  );
}
