import { nextCounterValue } from "../db/models/counter.js";

const EAT_OFFSET_MS = 3 * 60 * 60 * 1000;

/** The year follows East Africa Time (UTC+3), per design doc §4. */
export function eatYear(date: Date): number {
  return new Date(date.getTime() + EAT_OFFSET_MS).getUTCFullYear();
}

export async function generateReference(receivedAt: Date): Promise<string> {
  const year = eatYear(receivedAt);
  const seq = await nextCounterValue(`inquiry-${year}`);
  return `BMC-${year}-${String(seq).padStart(5, "0")}`;
}
