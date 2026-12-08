/**
 * STUB (owner: sections-b). Pure, unit-testable open/closed logic in IST (Asia/Kolkata),
 * driven by `hours` in site.ts. Sunday is unconfirmed (hours.sunday === null) → status "unknown".
 * Keep these signatures; implement + add src/lib/hours.test.ts (`npm test`, node:test).
 */
import { hours } from "@/content/site";

export type OpenState = "open" | "closed" | "unknown";

export interface OpenStatus {
  state: OpenState;
  /** e.g. "Open now · until 1:30 PM", "Closed · opens 5:30 PM", "Sunday: please call to confirm". */
  label: string;
  /** Next opening as an IST wall-clock label, when known. */
  nextOpenLabel: string | null;
}

/** Wall-clock parts of `date` in IST. Pure. */
export function toIST(date: Date): { weekday: number; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: hours.timeZone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  return { weekday, minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

/** STUB: always "unknown" until implemented. */
export function getOpenStatus(_date: Date): OpenStatus {
  return { state: "unknown", label: hours.display, nextOpenLabel: null };
}
