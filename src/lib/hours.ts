/**
 * Pure, unit-testable open/closed logic in IST (Asia/Kolkata), driven by `hours` in site.ts.
 * Sunday is unconfirmed (hours.sunday === null) → state "unknown", never guessed.
 */
import { hours, type TimeSlot, type Weekday } from "@/content/site";

export type OpenState = "open" | "closed" | "unknown";

export interface OpenStatus {
  state: OpenState;
  /** e.g. "Open now · until 1:30 PM", "Closed · opens 5:30 PM", "Sunday: please call to confirm". */
  label: string;
  /** Next opening as an IST wall-clock label, when known. */
  nextOpenLabel: string | null;
}

export interface HoursConfig {
  timeZone: string;
  slots: readonly TimeSlot[];
  days: readonly Weekday[];
  sunday: readonly TimeSlot[] | null;
  sundayFallbackLabel: string;
}

const WEEKDAY_KEYS: readonly Weekday[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

/** Wall-clock parts of `date` in IST. Pure. */
export function toIST(
  date: Date,
  timeZone: string = hours.timeZone,
): { weekday: number; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const weekday = WEEKDAY_SHORT.indexOf(get("weekday") as (typeof WEEKDAY_SHORT)[number]);
  return { weekday, minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

/** "13:30" → 810. */
export function parseMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

/** "17:30" → "5:30 PM". */
export function formatTime(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

/**
 * Slots for a weekday index (0 = Sunday).
 * Returns null when unknown (Sunday not confirmed), [] when confirmed closed.
 */
function slotsFor(weekday: number, cfg: HoursConfig): readonly TimeSlot[] | null {
  if (weekday === 0) return cfg.sunday;
  return cfg.days.includes(WEEKDAY_KEYS[weekday]) ? cfg.slots : [];
}

export function getOpenStatus(date: Date, cfg: HoursConfig = hours): OpenStatus {
  const { weekday, minutes } = toIST(date, cfg.timeZone);
  const today = slotsFor(weekday, cfg);

  if (today === null) {
    return {
      state: "unknown",
      label: cfg.sundayFallbackLabel,
      nextOpenLabel: nextOpening(weekday, minutes, cfg, true),
    };
  }

  const current = today.find(
    (s) => minutes >= parseMinutes(s.opens) && minutes < parseMinutes(s.closes),
  );
  if (current) {
    return {
      state: "open",
      label: `Open now · until ${formatTime(current.closes)}`,
      nextOpenLabel: null,
    };
  }

  const next = nextOpening(weekday, minutes, cfg, false);
  const skippedUnknown = unknownBetween(weekday, minutes, cfg);
  const base = next ? `Closed · opens ${next}` : "Closed";
  return {
    state: "closed",
    label: skippedUnknown ? `${base} (${cfg.sundayFallbackLabel})` : base,
    nextOpenLabel: next,
  };
}

/** true when a day with unknown hours lies between now and the next confirmed opening. */
function unknownBetween(weekday: number, minutes: number, cfg: HoursConfig): boolean {
  const todaySlots = slotsFor(weekday, cfg) ?? [];
  if (todaySlots.some((s) => parseMinutes(s.opens) > minutes)) return false;
  for (let i = 1; i <= 7; i++) {
    const slots = slotsFor((weekday + i) % 7, cfg);
    if (slots === null) return true;
    if (slots.length > 0) return false;
  }
  return false;
}

/** Next confirmed opening label ("5:30 PM", "Tomorrow 10:00 AM", "Mon 10:00 AM"), or null. */
function nextOpening(
  weekday: number,
  minutes: number,
  cfg: HoursConfig,
  skipToday: boolean,
): string | null {
  if (!skipToday) {
    const later = (slotsFor(weekday, cfg) ?? []).find((s) => parseMinutes(s.opens) > minutes);
    if (later) return formatTime(later.opens);
  }
  for (let i = 1; i <= 7; i++) {
    const day = (weekday + i) % 7;
    const first = slotsFor(day, cfg)?.[0];
    if (first) {
      const when = i === 1 ? "Tomorrow" : WEEKDAY_SHORT[day];
      return `${when} ${formatTime(first.opens)}`;
    }
  }
  return null;
}

/** Today's calendar date in IST as `YYYY-MM-DD` (for `<input type="date" min>` and past-date checks). */
export function istDateString(date: Date, timeZone: string = hours.timeZone): string {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/** true when `slot` has already closed for today (IST) at `now`. */
export function hasSlotClosed(slot: TimeSlot, now: Date, timeZone: string = hours.timeZone) {
  return toIST(now, timeZone).minutes >= parseMinutes(slot.closes);
}
