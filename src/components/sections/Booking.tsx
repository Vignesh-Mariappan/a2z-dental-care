/**
 * STUB (owner: sections-b). Contract: default export, no props, copy from src/content/site.ts,
 * root <section id aria-labelledby>.
 * Form: react-hook-form + zod; consume onBookingIntent() from src/lib/booking-intent.ts.
 */
import { booking } from "@/content/site";

export default function Booking() {
  return (
    <section
      id={booking.id}
      aria-labelledby={`${booking.id}-heading`}
      className="container-site section-y"
    >
      <h2 id={`${booking.id}-heading`} className="text-h2 font-bold">
        {booking.heading}
      </h2>
    </section>
  );
}
