/**
 * STUB (owner: sections-b). Pure WhatsApp / mailto composition for the booking form.
 * Keep these signatures; implement + add src/lib/whatsapp.test.ts.
 */
import { clinic } from "@/content/site";

export interface BookingRequest {
  name: string;
  phone: string;
  email?: string;
  treatment: string;
  date: string;
  slot: string;
  message?: string;
}

/** https://wa.me/918939596662?text=… Pure. */
export function buildWhatsAppUrl(text: string, number: string = clinic.whatsapp.number): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

/** STUB: compose the prefilled booking message. */
export function composeBookingMessage(req: BookingRequest): string {
  return `Booking request from ${req.name}`;
}

/** STUB: mailto: fallback with subject + body. */
export function buildMailtoUrl(req: BookingRequest): string {
  return `${clinic.email.mailto}?subject=${encodeURIComponent("Appointment request")}&body=${encodeURIComponent(composeBookingMessage(req))}`;
}
