/**
 * Smile transformations (server component). Rendered only when flags.beforeAfter is true
 * (page.tsx gates it). With no cases in site.ts it shows a single clearly-marked placeholder
 * slider: no real or fabricated patient photos.
 */
import { smileTransform } from "@/content/site";
import { Reveal } from "@/components/motion/Reveal";
import SmileTransformSlider, { type SliderCase } from "./SmileTransformSlider";

const placeholder: SliderCase = {
  id: "placeholder",
  title: smileTransform.heading,
  before: null,
  after: null,
  alt: "",
};

export default function SmileTransform() {
  const items: SliderCase[] =
    smileTransform.cases.length > 0 ? [...smileTransform.cases] : [placeholder];

  return (
    <section
      id={smileTransform.id}
      aria-labelledby={`${smileTransform.id}-heading`}
      className="container-site scroll-mt-20 section-y"
    >
      <Reveal className="max-w-2xl">
        <p className="eyebrow">{smileTransform.eyebrow}</p>
        <h2 id={`${smileTransform.id}-heading`} className="mt-3 text-h2 font-bold text-ink">
          {smileTransform.heading}
        </h2>
      </Reveal>
      <Reveal className="mt-8 grid gap-6 md:grid-cols-2">
        {items.map((item) => (
          <SmileTransformSlider key={item.id} item={item} />
        ))}
      </Reveal>
    </section>
  );
}
