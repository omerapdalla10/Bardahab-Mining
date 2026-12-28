import Link from "next/link";

/** Opens the inquiry form with "partnership" already chosen. */
export function PartnerButton({
  label,
  href,
  className = "",
  onClick,
}: {
  label: string;
  href: string;
  className?: string;
  onClick?: () => void;
}) {
  if (!label) return null;
  return (
    <Link
      href={href || "/contact"}
      onClick={onClick}
      className={`group shrink-0 items-center justify-center gap-3 whitespace-nowrap rounded-sm border border-gold px-4 py-2.5 text-sm font-semibold text-gold transition hover:bg-gold hover:text-graphite focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${className}`}
    >
      {label}
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
      >
        <path d="M7 17L17 7M8 7h9v9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Link>
  );
}
