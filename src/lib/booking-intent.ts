/**
 * Booking pre-fill contract (Services dialog → Booking form). Owner: lead.
 *
 * Producer (e.g. a Services dialog CTA):   requestBooking("dental-implants")
 *   → sets location.hash to `#book?treatment=dental-implants` (shareable, works without JS state),
 *     dispatches BOOKING_INTENT_EVENT, and scrolls to the booking section.
 * Consumer (Booking form):                 useEffect(() => onBookingIntent(id => setValue("treatment", id)), [])
 *   → fires immediately if the current hash already carries a treatment (deep link / reload),
 *     then on every subsequent request.
 *
 * Pure, framework-free; safe to import from any client component.
 */
import { sectionIds, services, type ServiceId } from "@/content/site";

export const BOOKING_INTENT_EVENT = "a2z:booking-intent";

export interface BookingIntentDetail {
  treatment: ServiceId;
}

const serviceIds = new Set<string>(services.map((s) => s.id));

export function isServiceId(value: unknown): value is ServiceId {
  return typeof value === "string" && serviceIds.has(value);
}

/** `#book?treatment=invisalign` → "invisalign"; anything else → null. Pure. */
export function parseBookingHash(hash: string): ServiceId | null {
  const [anchor, query = ""] = hash.replace(/^#/, "").split("?");
  if (anchor !== sectionIds.booking) return null;
  const treatment = new URLSearchParams(query).get("treatment");
  return isServiceId(treatment) ? treatment : null;
}

export function bookingHash(treatment: ServiceId): string {
  return `#${sectionIds.booking}?treatment=${encodeURIComponent(treatment)}`;
}

export function requestBooking(treatment: ServiceId): void {
  if (typeof window === "undefined") return;
  history.replaceState(null, "", bookingHash(treatment));
  window.dispatchEvent(
    new CustomEvent<BookingIntentDetail>(BOOKING_INTENT_EVENT, { detail: { treatment } }),
  );
  const target = document.getElementById(sectionIds.booking);
  if (!target) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Lenis (when active) intercepts native smooth scroll; fall back to native otherwise.
  const lenis = (window as Window & { __lenis?: { scrollTo: (t: Element) => void } }).__lenis;
  if (lenis && !reduce) lenis.scrollTo(target);
  else target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}

/** Subscribe to booking intents. Returns an unsubscribe function. */
export function onBookingIntent(callback: (treatment: ServiceId) => void): () => void {
  if (typeof window === "undefined") return () => {};
  const initial = parseBookingHash(window.location.hash);
  if (initial) callback(initial);
  const handler = (e: Event) => callback((e as CustomEvent<BookingIntentDetail>).detail.treatment);
  window.addEventListener(BOOKING_INTENT_EVENT, handler);
  return () => window.removeEventListener(BOOKING_INTENT_EVENT, handler);
}
