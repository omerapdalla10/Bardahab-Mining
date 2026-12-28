import Link from "next/link";
import type { ReactNode } from "react";

const base =
  "inline-flex items-center justify-center rounded-sm px-6 py-3 font-medium transition hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

const variants = {
  primary: "bg-gold text-graphite hover:brightness-110",
  secondary: "border border-gold text-gold bg-transparent hover:bg-gold/10",
  // For ivory sections, where gold text is too faint to read (BRD-04).
  outlineDark: "border border-graphite text-graphite bg-transparent hover:bg-graphite/5",
} as const;

export function Button({
  href,
  variant = "primary",
  children,
}: {
  href: string;
  variant?: keyof typeof variants;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={`${base} ${variants[variant]}`}>
      {children}
    </Link>
  );
}
