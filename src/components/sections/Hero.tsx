/**
 * STUB (owner: sections-a). Contract: default export, no props, copy from site.ts.
 * The page's ONLY <h1>. The H1 is the LCP element; the visual slot is <HeroToothLoader />.
 */
import { hero } from "@/content/site";
import { HeroToothLoader } from "@/components/three/HeroToothLoader";

export default function Hero() {
  return (
    <section
      id={hero.id}
      aria-labelledby={`${hero.id}-heading`}
      className="container-site pt-32 pb-16"
    >
      <p className="eyebrow">{hero.eyebrow}</p>
      <h1 id={`${hero.id}-heading`} className="text-display font-extrabold">
        {hero.h1}
      </h1>
      <p className="mt-2 text-h3">{hero.subline}</p>
      <p className="mt-4 text-lead">{hero.body}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <a href={hero.primaryCta.href}>{hero.primaryCta.label}</a>
        <a href={hero.secondaryCta.href} target="_blank" rel="noopener noreferrer">
          {hero.secondaryCta.label}
        </a>
      </div>
      <ul className="mt-4 flex flex-wrap gap-3">
        <li>
          <a href={hero.badges.google.href}>★ {hero.badges.google.label}</a>
        </li>
        <li>
          <a href={hero.badges.practo.href} target="_blank" rel="noopener noreferrer">
            {hero.badges.practo.label}
          </a>
        </li>
      </ul>
      <HeroToothLoader className="mt-8 w-64" />
    </section>
  );
}
