"use client";

import { useState } from "react";

const RANGES = [
  { days: 7, step: 1 },
  { days: 30, step: 3 },
  { days: 90, step: 9 },
];
const DAY = 86_400_000;
const short = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });

/** Inquiries received, grouped into equal periods that end today. */
export function InquiryChart({ received }: { received: Date[] }) {
  const [range, setRange] = useState(RANGES[1]);
  const [active, setActive] = useState<number | null>(null);

  const end = new Date();
  end.setHours(24, 0, 0, 0);
  const count = Math.ceil(range.days / range.step);
  const bars = Array.from({ length: count }, (_, i) => {
    const to = end.getTime() - (count - 1 - i) * range.step * DAY;
    const from = to - range.step * DAY;
    const value = received.filter((d) => d.getTime() >= from && d.getTime() < to).length;
    const label = short.format(from);
    const period = range.step === 1 ? label : `${label} to ${short.format(to - DAY)}`;
    return { label, period, value };
  });
  const total = bars.reduce((sum, bar) => sum + bar.value, 0);
  // An even top value, so the middle grid line is a whole number.
  const top = Math.max(2, Math.ceil(Math.max(...bars.map((b) => b.value)) / 2) * 2);

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="admin-card-title">Inquiries received</h2>
          <p className="text-sm text-graphite/70">
            {total} in the last {count * range.step} days
          </p>
        </div>
        <div role="group" aria-label="Period" className="flex gap-1 rounded-lg bg-graphite/5 p-1 text-xs font-medium">
          {RANGES.map((r) => (
            <button
              key={r.days}
              type="button"
              aria-pressed={r.days === range.days}
              onClick={() => setRange(r)}
              className="cursor-pointer rounded-md px-3 py-1.5 aria-pressed:bg-white aria-pressed:font-semibold aria-pressed:shadow-sm"
            >
              {r.days} days
            </button>
          ))}
        </div>
      </div>

      <div aria-hidden="true" className="mt-5 flex gap-2 text-xs text-graphite/70">
        <div className="flex h-56 flex-col justify-between text-right">
          <span>{top}</span>
          <span>{top / 2}</span>
          <span>0</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="relative flex h-56 items-end gap-0.5 border-b border-graphite/30">
            <div className="absolute inset-x-0 top-0 border-t border-graphite/10" />
            <div className="absolute inset-x-0 top-1/2 border-t border-graphite/10" />
            {bars.map((bar, i) => (
              <div
                key={bar.period}
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
                className="relative flex h-full flex-1 items-end justify-center"
              >
                <div className="w-full max-w-6 rounded-t bg-gold" style={{ height: `${(bar.value / top) * 100}%` }} />
                {active === i && (
                  <span className="absolute top-0 z-10 whitespace-nowrap rounded bg-graphite px-2 py-1 text-ivory">
                    {bar.period}: {bar.value}
                  </span>
                )}
              </div>
            ))}
          </div>
          <div className="mt-1 flex gap-0.5">
            {bars.map((bar, i) => (
              <span key={bar.period} className="flex w-0 flex-1 justify-center whitespace-nowrap">
                {(count - 1 - i) % 3 === 0 ? bar.label : ""}
              </span>
            ))}
          </div>
        </div>
      </div>

      <table className="sr-only">
        <caption>Inquiries received per period</caption>
        <tbody>
          {bars.map((bar) => (
            <tr key={bar.period}>
              <th scope="row">{bar.period}</th>
              <td>{bar.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
