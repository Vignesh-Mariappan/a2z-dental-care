/**
 * STUB (owner: sections-b). Contract: default export, no props, copy from src/content/site.ts,
 * root <section id aria-labelledby>.
 * Rendered only when flags.beforeAfter is true (page.tsx gates it).
 */
import { smileTransform } from "@/content/site";

export default function SmileTransform() {
  return (
    <section
      id={smileTransform.id}
      aria-labelledby={`${smileTransform.id}-heading`}
      className="container-site section-y"
    >
      <h2 id={`${smileTransform.id}-heading`} className="text-h2 font-bold">
        {smileTransform.heading}
      </h2>
    </section>
  );
}
