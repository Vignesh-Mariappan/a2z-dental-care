/**
 * STUB (owner: sections-a). Contract: default export, no props, copy from src/content/site.ts,
 * root <section id aria-labelledby>.
 */
import { about } from "@/content/site";

export default function About() {
  return (
    <section
      id={about.id}
      aria-labelledby={`${about.id}-heading`}
      className="container-site section-y"
    >
      <h2 id={`${about.id}-heading`} className="text-h2 font-bold">
        {about.heading}
      </h2>
      {about.paragraphs.map((p) => (
        <p key={p} className="mt-4 text-lead">
          {p}
        </p>
      ))}
    </section>
  );
}
