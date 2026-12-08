/**
 * STUB (owner: sections-b). Contract: default export, no props, copy from src/content/site.ts,
 * root <section id aria-labelledby>.
 */
import { reviewsSection } from "@/content/site";

export default function Reviews() {
  return (
    <section
      id={reviewsSection.id}
      aria-labelledby={`${reviewsSection.id}-heading`}
      className="container-site section-y"
    >
      <h2 id={`${reviewsSection.id}-heading`} className="text-h2 font-bold">
        {reviewsSection.heading}
      </h2>
    </section>
  );
}
