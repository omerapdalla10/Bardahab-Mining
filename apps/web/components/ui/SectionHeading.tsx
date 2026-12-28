export function SectionHeading({
  children,
  tone = "onGraphite",
}: {
  children: React.ReactNode;
  tone?: "onGraphite" | "onIvory";
}) {
  // BRD-04: gold on ivory fails contrast (1.9:1), so headings in ivory sections
  // are graphite, with gold kept for decorative lines only.
  const color = tone === "onIvory" ? "text-graphite" : "text-gold";
  return (
    <h2 className={`font-heading text-2xl font-semibold sm:text-3xl ${color}`}>
      {children}
      <span aria-hidden="true" className="mt-3 block h-0.5 w-12 bg-gold" />
    </h2>
  );
}
