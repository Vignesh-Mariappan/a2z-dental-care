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

/**
 * Normalise an Indian mobile number to its 10 national digits, or null when invalid.
 * Accepts spaces/dashes/brackets and +91, 91 or 0 prefixes. Must start with 6–9.
 */
export function normalizeIndianPhone(input: string): string | null {
  let digits = input.replace(/[\s\-().]/g, "");
  if (!/^\+?\d+$/.test(digits)) return null;
  digits = digits.replace(/^\+/, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  else if (digits.length === 13 && digits.startsWith("091")) digits = digits.slice(3);
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

/** "9876543210" → "+91 98765 43210". */
export function formatIndianPhone(national: string): string {
  return `+91 ${national.slice(0, 5)} ${national.slice(5)}`;
}
