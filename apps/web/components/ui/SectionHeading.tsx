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
    <h2 className={`font-heading text-2xl font-semibold sm:text-3xl ${color}`}>{children}</h2>
  );
}
