/**
 * STUB (owner: sections-b). Contract: default export, no props, copy from src/content/site.ts,
 * root <section id aria-labelledby>.
 */
import { faqSection } from "@/content/site";
import { faq } from "@/content/site";

export default function Faq() {
  return (
    <section
      id={faqSection.id}
      aria-labelledby={`${faqSection.id}-heading`}
      className="container-site section-y"
    >
      <h2 id={`${faqSection.id}-heading`} className="text-h2 font-bold">
        {faqSection.heading}
      </h2>
      <dl className="mt-6 space-y-4">
        {faq.map((f) => (
          <div key={f.id}>
            <dt className="font-semibold">{f.question}</dt>
            <dd>{f.answer}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
