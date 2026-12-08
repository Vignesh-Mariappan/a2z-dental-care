import { test } from "node:test";
import assert from "node:assert/strict";
import {
  getOpenStatus,
  formatTime,
  toIST,
  istDateString,
  hasSlotClosed,
  type HoursConfig,
} from "./hours";
import { hours } from "@/content/site";

/** IST = UTC+5:30. Build a Date from an IST wall-clock time. 2026-12-07 is a Monday. */
function ist(day: number, hh: number, mm: number): Date {
  return new Date(Date.UTC(2026, 11, day, hh, mm) - (5 * 60 + 30) * 60_000);
}
const MON = 7;
const SAT = 12;
const SUN = 13;

test("formatTime", () => {
  assert.equal(formatTime("10:00"), "10:00 AM");
  assert.equal(formatTime("13:30"), "1:30 PM");
  assert.equal(formatTime("12:00"), "12:00 PM");
  assert.equal(formatTime("00:05"), "12:05 AM");
});

test("toIST uses Asia/Kolkata regardless of host zone", () => {
  assert.deepEqual(toIST(ist(MON, 10, 0)), { weekday: 1, minutes: 600 });
  assert.deepEqual(toIST(ist(SUN, 23, 59)), { weekday: 0, minutes: 1439 });
});

test("open during the morning slot", () => {
  const s = getOpenStatus(ist(MON, 11, 0));
  assert.equal(s.state, "open");
  assert.equal(s.label, "Open now · until 1:30 PM");
});

test("opening minute is open, closing minute is closed", () => {
  assert.equal(getOpenStatus(ist(MON, 10, 0)).state, "open");
  assert.equal(getOpenStatus(ist(MON, 13, 30)).state, "closed");
});

test("midday break reports the evening opening", () => {
  const s = getOpenStatus(ist(MON, 14, 0));
  assert.equal(s.state, "closed");
  assert.equal(s.label, "Closed · opens 5:30 PM");
  assert.equal(s.nextOpenLabel, "5:30 PM");
});

test("open during the evening slot", () => {
  assert.equal(getOpenStatus(ist(MON, 20, 59)).label, "Open now · until 9:00 PM");
});

test("after close reports tomorrow", () => {
  const s = getOpenStatus(ist(MON, 21, 0));
  assert.equal(s.state, "closed");
  assert.equal(s.nextOpenLabel, "Tomorrow 10:00 AM");
});

test("before opening reports the first slot", () => {
  assert.equal(getOpenStatus(ist(MON, 8, 0)).label, "Closed · opens 10:00 AM");
});

test("Sunday with null hours is unknown", () => {
  const s = getOpenStatus(ist(SUN, 11, 0));
  assert.equal(s.state, "unknown");
  assert.equal(s.label, hours.sundayFallbackLabel);
  assert.equal(s.nextOpenLabel, "Tomorrow 10:00 AM");
});

test("Saturday night does not promise a Sunday opening", () => {
  const s = getOpenStatus(ist(SAT, 21, 30));
  assert.equal(s.state, "closed");
  assert.equal(s.nextOpenLabel, "Mon 10:00 AM");
  assert.match(s.label, /Sunday: please call to confirm/);
});

test("UTC instant that is already the next day in IST", () => {
  // 2026-12-07 19:00 UTC = Tue 2026-12-08 00:30 IST → closed, opens 10:00 AM today
  const s = getOpenStatus(new Date(Date.UTC(2026, 11, 7, 19, 0)));
  assert.equal(s.state, "closed");
  assert.equal(s.label, "Closed · opens 10:00 AM");
});

test("confirmed Sunday slots are honoured", () => {
  const cfg: HoursConfig = {
    ...hours,
    sunday: [{ opens: "10:00", closes: "13:00", label: "10:00 AM – 1:00 PM" }],
  };
  assert.equal(getOpenStatus(ist(SUN, 11, 0), cfg).state, "open");
  assert.equal(getOpenStatus(ist(SUN, 14, 0), cfg).nextOpenLabel, "Tomorrow 10:00 AM");
});

test("istDateString rolls over at IST midnight, not UTC", () => {
  // 2026-12-07 19:00 UTC = 2026-12-08 00:30 IST
  assert.equal(istDateString(new Date(Date.UTC(2026, 11, 7, 19, 0))), "2026-12-08");
  assert.equal(istDateString(ist(MON, 23, 59)), "2026-12-07");
});

test("hasSlotClosed", () => {
  const evening = hours.slots[1];
  assert.equal(hasSlotClosed(evening, ist(MON, 20, 59)), false);
  assert.equal(hasSlotClosed(evening, ist(MON, 21, 0)), true);
});
