import type { PageText } from "@bardahab/shared";
import { Container } from "../ui/Container";

// The small chart lines are decoration and repeat by row. The figures are typed
// in by staff, so keep a notice on screen for as long as they are not live.
const LINES = [
  {
    color: "#85611f",
    points: "0,31 4,30 8,30 12,26 16,27 20,21 24,23 28,24 32,20 36,16 40,17 44,15 48,16 52,10 56,12 60,7 64,11 68,9 72,13 76,8 80,7 84,8 88,3 92,6 96,4 100,10 104,8 108,4 112,6 116,3",
  },
  {
    color: "#4f6d8f",
    points: "0,30 4,28 8,31 12,25 16,23 20,26 24,24 28,20 32,21 36,19 40,21 44,17 48,14 52,15 56,13 60,17 64,17 68,11 72,8 76,9 80,12 84,10 88,6 92,7 96,3 100,5 104,4 108,6 112,9 116,5",
  },
];

export function MarketSnapshot({ text }: { text: PageText }) {
  const metals = text.list("market.metals");
  if (metals.length === 0) return null;

  return (
    <section aria-label="Market snapshot" className="border-b border-[#dde1e9] bg-white text-[#0a2342]">
      <Container className="grid md:grid-cols-[1.04fr_1fr_1fr] md:divide-x md:divide-[#dde1e9]">
        <div className="flex flex-col justify-center py-5 md:pr-6">
          <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-[#85611f]" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m3 17 6-6 4 4 8-8M14 7h7v7" />
            </svg>
            {text.text("market.title")}
          </p>
          <p className="mt-1 text-sm text-[#4a5568]">{text.text("market.note")}</p>
        </div>
        {metals.map((metal, i) => (
          <div
            key={i}
            className="flex items-center justify-between gap-4 border-t border-[#dde1e9] py-5 md:border-t-0 md:px-6"
          >
            <div>
              <p className="font-medium">
                {metal.name} <span className="ml-1 text-xs tracking-wide text-[#4a5568]">{metal.symbol}</span>
              </p>
              <p className="text-xl font-semibold">
                {metal.price} <span className="text-xs font-normal text-[#4a5568]">/ {metal.unit}</span>
              </p>
            </div>
            <svg aria-hidden="true" viewBox="0 0 116 36" className="h-9 w-28 shrink-0 fill-none">
              <path d="M0 34H116" className="stroke-[#dde1e9]" strokeDasharray="2 3" />
              <polyline points={LINES[i % LINES.length].points} stroke={LINES[i % LINES.length].color} strokeWidth="1.5" strokeLinejoin="round" />
            </svg>
          </div>
        ))}
      </Container>
    </section>
  );
}
