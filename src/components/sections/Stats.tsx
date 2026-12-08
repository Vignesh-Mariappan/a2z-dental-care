/**
 * STUB (owner: sections-a). Contract: default export, no props, copy from src/content/site.ts,
 * root <section id aria-labelledby>.
 * Stats band: Counter primitives, only the four real numbers.
 */
import { stats } from "@/content/site";

export default function Stats() {
  return (
    <section
      id={stats.id}
      aria-labelledby={`${stats.id}-heading`}
      className="container-site section-y"
    >
      <h2 id={`${stats.id}-heading`} className="text-h2 font-bold">
        {stats.heading}
      </h2>
      <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.items.map((s) => (
          <li key={s.label}>
            <strong className="block text-h3">{`${s.prefix}${s.value}${s.suffix}`}</strong>
            {s.label}
          </li>
        ))}
      </ul>
    </section>
  );
}
