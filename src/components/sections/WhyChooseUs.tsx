/**
 * STUB (owner: sections-a). Contract: default export, no props, copy from src/content/site.ts,
 * root <section id aria-labelledby>.
 */
import { whyChooseUs } from "@/content/site";

export default function WhyChooseUs() {
  return (
    <section
      id={whyChooseUs.id}
      aria-labelledby={`${whyChooseUs.id}-heading`}
      className="container-site section-y"
    >
      <h2 id={`${whyChooseUs.id}-heading`} className="text-h2 font-bold">
        {whyChooseUs.heading}
      </h2>
    </section>
  );
}
