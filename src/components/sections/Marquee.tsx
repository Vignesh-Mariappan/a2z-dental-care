/**
 * STUB (owner: sections-a). Contract: default export, no props, copy from src/content/site.ts,
 * root <section id aria-labelledby>.
 * Two marquee rows (services; trust.patientsLove). Heading may be sr-only.
 */
import { marquee } from "@/content/site";

export default function Marquee() {
  return (
    <section
      id={marquee.id}
      aria-labelledby={`${marquee.id}-heading`}
      className="container-site section-y"
    >
      <h2 id={`${marquee.id}-heading`} className="text-h2 font-bold">
        {marquee.heading}
      </h2>
    </section>
  );
}
