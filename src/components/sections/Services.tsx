/**
 * STUB (owner: sections-a). Contract: default export, no props, copy from src/content/site.ts,
 * root <section id aria-labelledby>.
 * Dialog CTA → requestBooking(id) from src/lib/booking-intent.ts.
 */
import { servicesSection } from "@/content/site";
import { services } from "@/content/site";

export default function Services() {
  return (
    <section
      id={servicesSection.id}
      aria-labelledby={`${servicesSection.id}-heading`}
      className="container-site section-y"
    >
      <h2 id={`${servicesSection.id}-heading`} className="text-h2 font-bold">
        {servicesSection.heading}
      </h2>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((s) => (
          <li key={s.id}>
            <h3 className="text-h3 font-semibold">{s.name}</h3>
            <p>{s.summary}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
