/**
 * STUB (owner: sections-b). Contract: default export, no props, copy from src/content/site.ts,
 * root <section id aria-labelledby>.
 */
import { doctorsSection } from "@/content/site";
import { doctors } from "@/content/site";

export default function Doctors() {
  return (
    <section
      id={doctorsSection.id}
      aria-labelledby={`${doctorsSection.id}-heading`}
      className="container-site section-y"
    >
      <h2 id={`${doctorsSection.id}-heading`} className="text-h2 font-bold">
        {doctorsSection.heading}
      </h2>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {doctors.map((d) => (
          <li key={d.id}>
            <h3 className="font-semibold">{d.name}</h3>
            <p>{d.specialty}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
