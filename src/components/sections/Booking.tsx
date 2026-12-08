/**
 * Booking section (server component): copy + trust cues are static HTML; the form is a client island.
 */
import { MessageCircle, Phone } from "lucide-react";
import { booking, clinic, contact, hours } from "@/content/site";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";
import BookingFormLazy from "./BookingFormLazy";

export default function Booking() {
  return (
    <section
      id={booking.id}
      aria-labelledby={`${booking.id}-heading`}
      className="relative scroll-mt-20 overflow-hidden section-y"
    >
      <div className="absolute inset-0 -z-10 bg-aurora opacity-70" aria-hidden="true" />
      <div className="container-site grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
        <Reveal className="lg:pt-6">
          <p className="eyebrow">{booking.eyebrow}</p>
          <h2 id={`${booking.id}-heading`} className="mt-3 text-h2 font-bold text-ink">
            {booking.heading}
          </h2>
          <p className="mt-4 max-w-md text-lead text-slate-text">{booking.intro}</p>
          <dl className="mt-8 space-y-4 text-sm">
            <div>
              <dt className="font-semibold text-ink">{contact.hoursHeading}</dt>
              <dd className="mt-1 text-slate-text">
                {hours.display}
                <br />
                {hours.sundayFallbackLabel}
              </dd>
            </div>
            <div>
              <dt className="sr-only">{clinic.name}</dt>
              <dd className="flex flex-wrap gap-3">
                <Button asChild variant="whatsapp">
                  <a href={clinic.whatsapp.url} target="_blank" rel="noopener noreferrer">
                    <MessageCircle aria-hidden="true" />
                    {clinic.whatsapp.display}
                  </a>
                </Button>
                <Button asChild variant="glass">
                  <a href={clinic.phone.tel}>
                    <Phone aria-hidden="true" />
                    {clinic.phone.display}
                  </a>
                </Button>
              </dd>
            </div>
          </dl>
        </Reveal>
        <Reveal delay={0.1}>
          <BookingFormLazy />
        </Reveal>
      </div>
    </section>
  );
}
