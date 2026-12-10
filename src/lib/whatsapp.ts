/**
 * Pure WhatsApp / mailto composition for the booking form.
 */
import { clinic } from "@/content/site";

export interface BookingRequest {
  name: string;
  phone: string;
  email?: string;
  treatment: string;
  /** ISO date `YYYY-MM-DD`. */
  date: string;
  /** Human label of the chosen time slot. */
  slot: string;
  message?: string;
}

/** https://wa.me/918939596662?text=… Pure. */
export function buildWhatsAppUrl(text: string, number: string = clinic.whatsapp.number): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

/** `2026-12-09` → "Wed, 9 Dec 2026". Falls back to the raw value when unparsable. Timezone-safe. */
export function formatDateLabel(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

/** Compose the prefilled booking message (plain text, WhatsApp-friendly). */
export function composeBookingMessage(req: BookingRequest): string {
  const lines = [
    `Hello ${clinic.name}, I would like to book an appointment.`,
    "",
    `Name: ${req.name.trim()}`,
    `Phone: ${req.phone.trim()}`,
  ];
  const email = req.email?.trim();
  if (email) lines.push(`Email: ${email}`);
  lines.push(
    `Treatment: ${req.treatment}`,
    `Preferred date: ${formatDateLabel(req.date)}`,
    `Preferred time: ${req.slot}`,
  );
  const message = req.message?.trim();
  if (message) lines.push(`Message: ${message}`);
  return lines.join("\n");
}

/** mailto: fallback with subject + body. */
export function buildMailtoUrl(req: BookingRequest): string {
  const subject = `Appointment request: ${req.treatment}`;
  return `${clinic.email.mailto}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(composeBookingMessage(req))}`;
}

/** Max characters the phone input accepts; generous so pasted "00971 (0)50 123 4567" is never truncated. */
export const PHONE_MAX_LENGTH = 25;

/** Separators ignored inside a phone number: whitespace (incl. NBSP), any dash, dots, brackets, slashes. */
const PHONE_SEPARATORS = /[\s\p{Pd}\u2212.()[\]{}/]/gu;

/** Devanagari (U+0966–096F) and Tamil (U+0BE6–0BEF) digits → ASCII (NFKC already maps full-width). */
function asciiDigits(input: string): string {
  return input.replace(/[\u0966-\u096F\u0BE6-\u0BEF]/g, (ch) => {
    const c = ch.charCodeAt(0);
    return String(c - (c >= 0x0be6 ? 0x0be6 : 0x0966));
  });
}

/**
 * Normalise an Indian phone number (mobile, or landline with its STD code) to its 10 national
 * digits, or null when invalid.
 * - Separators are ignored: any whitespace (incl. NBSP), any Unicode dash, dots, slashes, brackets.
 * - Full-width, Devanagari and Tamil digits are accepted.
 * - Prefixes +91, 0091, 091, 91 and a trunk 0 are stripped ("044 2345 6789" → "4423456789").
 * - Result must be exactly 10 digits starting 2–9 (Indian numbers never start with 0 or 1).
 * - "+" is allowed only as the first character, and only before 91.
 */
export function normalizeIndianPhone(input: string): string | null {
  const cleaned = asciiDigits(input.normalize("NFKC")).replace(PHONE_SEPARATORS, "");
  const m = /^(\+)?(\d+)$/.exec(cleaned);
  if (!m) return null;
  let digits = m[2];
  if (m[1]) {
    // International form: only India's country code is accepted.
    if (!digits.startsWith("91")) return null;
    digits = digits.slice(2);
  } else if (digits.length === 14 && digits.startsWith("0091")) digits = digits.slice(4);
  else if (digits.length === 13 && digits.startsWith("091")) digits = digits.slice(3);
  else if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  // Trunk prefix, also as "+91 (0)44 …".
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return /^[2-9]\d{9}$/.test(digits) ? digits : null;
}

/** "9876543210" → "+91 98765 43210" (also used for landlines: "4423456789" → "+91 44234 56789"). */
export function formatIndianPhone(national: string): string {
  return `+91 ${national.slice(0, 5)} ${national.slice(5)}`;
}

export interface ParsedPhone {
  /** How the number is shown back to the visitor and sent to the clinic, e.g. "+971 50 123 4567". */
  display: string;
  /** false = Indian number (formatted +91 XXXXX XXXXX); true = another country, kept as typed. */
  international: boolean;
}

/**
 * Parse a booking phone number: Indian by default, any other country when it starts with "+" or "00".
 * - Indian (no prefix, or +91 / 0091 / 091 / 91 / trunk 0): rules of `normalizeIndianPhone`.
 * - International: "+" or "00", then a country code other than 91, 8–15 digits in total (E.164),
 *   first digit 1–9. A trunk "(0)" written after the country code ("+44 (0)7700 900123") is dropped.
 *   Shown with the visitor's own grouping ("00" → "+", separators → single spaces), because without
 *   a per-country table we can't know where the country code ends.
 * Returns null when invalid. Caveat: a foreign local number typed WITHOUT its country code may look
 * Indian ("415 555 2671" → +91 41555 52671); the form shows the parsed number back so the visitor
 * can spot the "+91".
 */
export function parsePhone(input: string): ParsedPhone | null {
  const text = asciiDigits(input.normalize("NFKC")).trim();
  const indian = normalizeIndianPhone(text);
  if (indian) return { display: formatIndianPhone(indian), international: false };

  const withoutTrunk = text.replace(/\(\s*0\s*\)/g, " ");
  const m = /^(?:\+|00)(\d+)$/.exec(withoutTrunk.replace(PHONE_SEPARATORS, ""));
  if (!m) return null;
  const digits = m[1];
  // +91 numbers already failed the Indian rules above: don't let them through as "international".
  if (digits.startsWith("91") || !/^[1-9]\d{7,14}$/.test(digits)) return null;

  const grouped = withoutTrunk
    .replace(PHONE_SEPARATORS, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^(?:\+|00)\s*/, "+");
  return { display: grouped, international: true };
}
