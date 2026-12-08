/**
 * Contact & hours (server component). NAP is static HTML inside <address>; the live status badge,
 * copy-address button and map facade are small client islands.
 */
import { Mail, MessageCircle, Navigation, Phone } from "lucide-react";
import { clinic, contact, hours, ui } from "@/content/site";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";
import ContactOpenBadge from "./ContactOpenBadge";
import CopyAddressButton from "./ContactActions";
import ContactMap from "./ContactMap";

export default function Contact() {
  const a = contact.actions;
  return (
    <section
      id={contact.id}
      aria-labelledby={`${contact.id}-heading`}
      className="container-site scroll-mt-20 section-y"
    >
      <Reveal className="max-w-2xl">
        <p className="eyebrow">{contact.eyebrow}</p>
        <h2 id={`${contact.id}-heading`} className="mt-3 text-h2 font-bold text-ink">
          {contact.heading}
        </h2>
      </Reveal>

      <div className="mt-10 grid gap-6 lg:grid-cols-2 lg:gap-8">
        <Reveal className="flex flex-col rounded-3xl p-6 glass sm:p-8">
          <ContactOpenBadge className="self-start" />

          <address className="mt-6 text-lg leading-relaxed text-ink not-italic">
            <span className="block font-display font-bold">{clinic.name}</span>
            {clinic.address.full}
            <span className="mt-3 block">
              <a
                href={clinic.phone.tel}
                className="inline-flex tap-target items-center font-semibold text-brand-blue-700 underline-offset-4 hover:underline"
              >
                {clinic.phone.display}
              </a>
            </span>
            <span className="block">
              <a
                href={clinic.email.mailto}
                className="inline-flex tap-target items-center font-semibold break-all text-brand-blue-700 underline-offset-4 hover:underline"
              >
                {clinic.email.address}
              </a>
            </span>
          </address>

          <h3 className="mt-6 font-display text-base font-bold text-ink">{contact.hoursHeading}</h3>
          <ul className="mt-2 space-y-1 text-slate-text">
            <li>
              <span className="font-semibold text-ink">{hours.daysLabel}:</span> {hours.display}
            </li>
            <li>{hours.sundayFallbackLabel}</li>
            <li>{hours.emergency}</li>
          </ul>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Button asChild variant="brand">
              <a href={clinic.phone.tel}>
                <Phone aria-hidden="true" />
                {a.call}
              </a>
            </Button>
            <Button asChild variant="whatsapp">
              <a href={clinic.whatsapp.url} target="_blank" rel="noopener noreferrer">
                <MessageCircle aria-hidden="true" />
                {a.whatsapp}
              </a>
            </Button>
            <Button asChild variant="glass">
              <a href={clinic.email.mailto}>
                <Mail aria-hidden="true" />
                {a.email}
              </a>
            </Button>
            <Button asChild variant="glass" className="col-span-1">
              <a href={clinic.maps.directionsUrl} target="_blank" rel="noopener noreferrer">
                <Navigation aria-hidden="true" />
                {a.directions}
                <span className="sr-only"> {ui.newTabNote}</span>
              </a>
            </Button>
            <div className="col-span-2 sm:col-span-2 [&>button]:w-full">
              <CopyAddressButton />
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <ContactMap />
        </Reveal>
      </div>
    </section>
  );
}
