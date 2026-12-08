/**
 * STUB (owner: sections-b). Contract: default export, no props, copy from src/content/site.ts,
 * root <section id aria-labelledby>.
 * Teaser while flags.gallery is false; bento gallery + lightbox when true.
 */
import { ourClinic } from "@/content/site";

export default function OurClinic() {
  return (
    <section
      id={ourClinic.id}
      aria-labelledby={`${ourClinic.id}-heading`}
      className="container-site section-y"
    >
      <h2 id={`${ourClinic.id}-heading`} className="text-h2 font-bold">
        {ourClinic.heading}
      </h2>
    </section>
  );
}
