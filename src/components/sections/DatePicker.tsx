"use client";
/**
 * Accessible single-date picker for the booking form (replaces <input type="date">, whose native
 * iOS / Android pickers stay open after a day is tapped).
 *
 * - Radix Popover + a hand-built month grid; selecting a day closes the popover and Radix returns
 *   focus to the trigger.
 * - All dates are ISO `YYYY-MM-DD` strings built from Y/M/D integers via Date.UTC + getUTC* only
 *   (never toISOString on local dates), so the host time zone can't shift a day.
 * - Keyboard (APG date-picker grid): arrows move by day / week, Home / End to week start / end,
 *   PageUp / PageDown by month, Enter / Space select, Escape closes.
 */
import { useId, useRef, useState, type KeyboardEvent, type Ref } from "react";
import { Popover } from "radix-ui";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { formatDateLabel } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

/* ---------- pure, timezone-safe ISO date helpers ---------- */

interface YMD {
  y: number;
  m: number; // 1–12
  d: number;
}

function parse(iso: string): YMD | null {
  const r = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return r ? { y: Number(r[1]), m: Number(r[2]), d: Number(r[3]) } : null;
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Normalises overflow (e.g. day 0 or 32) through Date.UTC. */
function iso(y: number, m: number, d: number): string {
  const t = new Date(Date.UTC(y, m - 1, d));
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
}

function addDays(s: string, n: number): string {
  const p = parse(s)!;
  return iso(p.y, p.m, p.d + n);
}

const daysInMonth = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();

/** Same day `n` months later, clamped to the month's length (31 Jan + 1 → 28/29 Feb). */
function addMonths(s: string, n: number): string {
  const p = parse(s)!;
  const first = parse(iso(p.y, p.m + n, 1))!;
  return iso(first.y, first.m, Math.min(p.d, daysInMonth(first.y, first.m)));
}

const weekday = (s: string) => {
  const p = parse(s)!;
  return new Date(Date.UTC(p.y, p.m - 1, p.d)).getUTCDay(); // 0 = Sunday
};

const monthKey = (s: string) => s.slice(0, 7);
const clamp = (s: string, min: string, max: string) => (s < min ? min : s > max ? max : s);

const utcFormat = (opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...opts });
const monthFmt = utcFormat({ month: "long", year: "numeric" });
const fullFmt = utcFormat({ weekday: "long", day: "numeric", month: "long", year: "numeric" });
const dowShort = utcFormat({ weekday: "short" });
const dowLong = utcFormat({ weekday: "long" });
const toDate = (s: string) => {
  const p = parse(s)!;
  return new Date(Date.UTC(p.y, p.m - 1, p.d));
};
/** 2026-11-01 was a Sunday: weekday headers Sun → Sat. */
const WEEKDAYS = Array.from({ length: 7 }, (_, i) => toDate(iso(2026, 11, 1 + i)));

/** 6×7 grid of ISO dates covering the month of `s` (Sunday-first). */
function monthGrid(s: string): string[][] {
  const p = parse(s)!;
  const first = iso(p.y, p.m, 1);
  const start = addDays(first, -weekday(first));
  return Array.from({ length: 6 }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => addDays(start, w * 7 + d)),
  );
}

/* ---------- component ---------- */

export interface DatePickerLabels {
  placeholder: string;
  prevMonth: string;
  nextMonth: string;
}

export interface DatePickerProps {
  id: string;
  /** ISO `YYYY-MM-DD` or "". */
  value: string;
  onChange: (value: string) => void;
  /** Called when the trigger loses focus while the calendar is closed (form "touched"). */
  onBlur?: () => void;
  /** Earliest selectable ISO date (today in IST). */
  min: string;
  /** Latest selectable ISO date. */
  max: string;
  invalid?: boolean;
  labelledBy?: string;
  describedBy?: string;
  labels: DatePickerLabels;
  className?: string;
  triggerRef?: Ref<HTMLButtonElement>;
}

export function maxBookingDate(today: string, months = 6): string {
  return addMonths(today, months);
}

export default function DatePicker({
  id,
  value,
  onChange,
  onBlur,
  min,
  max,
  invalid,
  labelledBy,
  describedBy,
  labels,
  className,
  triggerRef,
}: DatePickerProps) {
  const uid = useId();
  const headingId = `${uid}-month`;
  const valueId = `${id}-value`;
  const [open, setOpen] = useState(false);
  const openRef = useRef(false);
  const selectable = (s: string) => s >= min && s <= max;
  const initialFocus = () => clamp(value && parse(value) ? value : min, min, max);
  const [focused, setFocused] = useState(initialFocus);
  const [viewMonth, setViewMonth] = useState(() => monthKey(initialFocus()));
  const gridRef = useRef<HTMLDivElement>(null);

  const focusDay = (s: string) => {
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${s}"]`)?.focus();
  };

  /** Move keyboard focus (and the visible month) to `s`, clamped to the selectable range. */
  const moveTo = (s: string) => {
    const next = clamp(s, min, max);
    setFocused(next);
    setViewMonth(monthKey(next));
    // The target may be in a month that renders on the next commit.
    requestAnimationFrame(() => focusDay(next));
  };

  const setOpenState = (next: boolean) => {
    openRef.current = next;
    if (next) {
      const f = initialFocus();
      setFocused(f);
      setViewMonth(monthKey(f));
    }
    setOpen(next);
  };

  const select = (s: string) => {
    if (!selectable(s)) return;
    onChange(s);
    setOpenState(false); // Radix restores focus to the trigger on close.
  };

  const onGridKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, () => string> = {
      ArrowLeft: () => addDays(focused, -1),
      ArrowRight: () => addDays(focused, 1),
      ArrowUp: () => addDays(focused, -7),
      ArrowDown: () => addDays(focused, 7),
      Home: () => addDays(focused, -weekday(focused)),
      End: () => addDays(focused, 6 - weekday(focused)),
      PageUp: () => addMonths(focused, e.shiftKey ? -12 : -1),
      PageDown: () => addMonths(focused, e.shiftKey ? 12 : 1),
    };
    const move = moves[e.key];
    if (move) {
      e.preventDefault();
      moveTo(move());
    }
  };

  const viewFirst = `${viewMonth}-01`;
  const canPrev = monthKey(min) < viewMonth;
  const canNext = monthKey(max) > viewMonth;
  const showMonth = (delta: number) => {
    const target = addMonths(viewFirst, delta);
    setViewMonth(monthKey(target));
    // Keep the roving tab stop inside the visible month.
    const p = parse(focused)!;
    const t = parse(target)!;
    setFocused(clamp(iso(t.y, t.m, Math.min(p.d, daysInMonth(t.y, t.m))), min, max));
  };

  const navBtn =
    "grid size-10 place-items-center rounded-full text-ink transition-colors hover:bg-pearl focus-visible:ring-[3px] focus-visible:ring-brand-blue/40 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent";

  return (
    <Popover.Root open={open} onOpenChange={setOpenState}>
      <Popover.Trigger asChild>
        <button
          ref={triggerRef}
          id={id}
          type="button"
          // aria-invalid isn't valid on role=button (ARIA 1.2); the error is announced through
          // aria-describedby and `data-invalid` drives the same red styling as the inputs.
          data-invalid={invalid || undefined}
          aria-labelledby={labelledBy ? `${labelledBy} ${valueId}` : undefined}
          aria-describedby={describedBy}
          onBlur={() => {
            if (!openRef.current) onBlur?.();
          }}
          className={cn(
            className,
            "flex cursor-pointer items-center justify-between gap-3 text-left data-[invalid=true]:border-signal data-[invalid=true]:ring-signal/20",
          )}
        >
          <span id={valueId} className={cn("truncate", !value && "text-slate-text/70")}>
            {value ? formatDateLabel(value) : labels.placeholder}
          </span>
          <CalendarDays className="size-5 shrink-0 text-slate-text" aria-hidden="true" />
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="bottom"
          align="start"
          sideOffset={8}
          collisionPadding={8}
          aria-labelledby={headingId}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            requestAnimationFrame(() => focusDay(focused));
          }}
          data-slot="date-picker"
          className="z-50 w-[min(20.5rem,calc(100vw-1rem))] rounded-3xl border border-input bg-white p-3 text-ink shadow-xl outline-none"
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <button
              type="button"
              className={navBtn}
              aria-label={labels.prevMonth}
              disabled={!canPrev}
              onClick={() => showMonth(-1)}
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <p id={headingId} aria-live="polite" className="font-display text-base font-bold">
              {monthFmt.format(toDate(viewFirst))}
            </p>
            <button
              type="button"
              className={navBtn}
              aria-label={labels.nextMonth}
              disabled={!canNext}
              onClick={() => showMonth(1)}
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
          </div>
          <div
            ref={gridRef}
            role="grid"
            aria-labelledby={headingId}
            onKeyDown={onGridKeyDown}
            className="grid gap-y-1"
          >
            <div role="row" className="grid grid-cols-7">
              {WEEKDAYS.map((d) => (
                <span
                  key={d.getUTCDay()}
                  role="columnheader"
                  aria-label={dowLong.format(d)}
                  className="grid h-8 place-items-center text-xs font-semibold text-slate-text"
                >
                  {dowShort.format(d).slice(0, 2)}
                </span>
              ))}
            </div>
            {monthGrid(viewFirst).map((week) => (
              <div key={week[0]} role="row" className="grid grid-cols-7">
                {week.map((day) => {
                  const inMonth = monthKey(day) === viewMonth;
                  if (!inMonth) return <span key={day} role="gridcell" aria-hidden="true" />;
                  const disabled = !selectable(day);
                  const selected = day === value;
                  const isToday = day === min;
                  return (
                    <span key={day} role="gridcell" aria-selected={selected} className="grid">
                      <button
                        type="button"
                        data-date={day}
                        tabIndex={day === focused ? 0 : -1}
                        aria-label={fullFmt.format(toDate(day))}
                        aria-disabled={disabled || undefined}
                        aria-current={isToday ? "date" : undefined}
                        onClick={() => select(day)}
                        onFocus={() => setFocused(day)}
                        className={cn(
                          "mx-auto grid size-10 place-items-center rounded-full text-sm font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-brand-blue/50 sm:size-11",
                          disabled
                            ? "cursor-not-allowed text-slate-text/40 line-through decoration-slate-text/30"
                            : "cursor-pointer hover:bg-pearl",
                          isToday && !selected && "ring-1 ring-brand-blue-700/50",
                          selected && "bg-brand-blue-700 text-white hover:bg-brand-blue-700",
                        )}
                      >
                        {parse(day)!.d}
                      </button>
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
