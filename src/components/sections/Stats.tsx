/**
 * Stats band (owner: sections-a). Server component; <Counter> hydrates each number.
 * Only the four real numbers from site.ts. The final value is in the static HTML.
 */
import { stats } from "@/content/site";
import { Counter } from "@/components/motion/Counter";
import { Reveal } from "@/components/motion/Reveal";

export default function Stats() {
  return (
    <section
      id={stats.id}
      aria-labelledby={`${stats.id}-heading`}
      className="noise relative overflow-clip bg-ink py-14 text-white sm:py-20"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-1/2 left-[10%] size-[28rem] rounded-full bg-aqua/20 blur-3xl" />
        <div className="absolute -right-10 -bottom-1/2 size-[26rem] rounded-full bg-teal/15 blur-3xl" />
        <div className="absolute inset-0 bg-dot-grid [mask-image:linear-gradient(180deg,transparent,#000,transparent)] opacity-30" />
      </div>

      <div className="relative container-site">
        <h2 id={`${stats.id}-heading`} className="sr-only">
          {stats.heading}
        </h2>
        <Reveal as="ul" stagger={0.1} className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {stats.items.map((s) => (
            <li key={s.label} className="rounded-3xl p-5 glass-dark sm:p-7">
              <p className="font-display text-[2.5rem] leading-none font-extrabold tracking-tight sm:text-6xl">
                <Counter
                  value={s.value}
                  prefix={s.prefix}
                  suffix={s.suffix}
                  className="bg-[linear-gradient(120deg,#ffffff_20%,#5db6e8_70%,#00c2cb)] bg-clip-text text-transparent"
                />
              </p>
              <p className="mt-3 font-display text-sm font-semibold text-white/85 sm:text-base">
                {s.label}
              </p>
              {"note" in s && s.note && <p className="mt-0.5 text-xs text-white/60">{s.note}</p>}
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
