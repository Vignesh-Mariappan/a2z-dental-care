/**
 * Hero (owner: sections-a). Server component; only SplitHeading / Magnetic / HeroToothLoader hydrate.
 * The page's ONLY <h1>, and the LCP element: the text is in the static HTML and painted at once;
 * the photo and 3D tooth never block it. Mobile: text first, photo card below. ≥1024px: the
 * art-directed photo becomes a full-bleed backdrop with the headline in its empty left space.
 */
import { ArrowUpRightIcon, MessageCircleIcon, StarIcon } from "lucide-react";
import { hero, trust } from "@/content/site";
import { LogoAssemble } from "@/components/brand/LogoAssemble";
import { HeroImage } from "@/components/media/HeroImage";
import { HeroToothLoader } from "@/components/three/HeroToothLoader";
import { Button } from "@/components/ui/button";
import { Magnetic } from "@/components/motion/Magnetic";
import { SplitHeading } from "@/components/motion/SplitHeading";

const isExternal = (href: string) => /^https?:\/\//.test(href);

interface RatingBadgeProps {
  label: string;
  href: string | null;
  starred?: boolean;
}

/** Rating badge: a link when a URL is known, otherwise a plain (non-interactive) badge. */
function RatingBadge({ label, href, starred = true }: RatingBadgeProps) {
  const body = (
    <>
      {starred && (
        <span className="flex items-center gap-0.5 text-[#e8a317]" aria-hidden="true">
          <StarIcon className="size-4 fill-current" />
        </span>
      )}
      <span>{label}</span>
      {href && <ArrowUpRightIcon className="size-4 text-brand-blue-700" aria-hidden="true" />}
    </>
  );
  const cls =
    "glass inline-flex min-h-11 items-center gap-2 rounded-2xl px-4 py-2 font-display text-sm font-semibold text-ink";
  if (!href) return <span className={cls}>{body}</span>;
  const external = isExternal(href);
  return (
    <a
      href={href}
      className={`${cls} transition-transform duration-200 hover:-translate-y-0.5`}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {body}
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  );
}

export default function Hero() {
  // Use the confirmed Google URL if one exists, else the in-page link from site.ts.
  const googleHref = trust.google.reviewsUrl ?? hero.badges.google.href;

  return (
    <section
      id={hero.id}
      aria-labelledby={`${hero.id}-heading`}
      className="relative isolate overflow-clip bg-porcelain lg:flex lg:min-h-[min(100svh,58rem)] lg:items-center"
    >
      {/* Aurora mesh + dot grid (decorative, transform-only animation) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -inset-[10%] animate-aurora bg-aurora will-change-transform" />
        <div className="absolute inset-0 bg-dot-grid [mask-image:radial-gradient(70%_60%_at_20%_30%,#000,transparent)]" />
      </div>

      <div className="container-site w-full pt-[5.75rem] pb-12 lg:py-36">
        <div className="relative z-10 max-w-xl lg:max-w-[36rem]">
          <div className="flex items-center gap-3">
            <LogoAssemble playOn="intro" variant="mark" title="" className="h-10 shrink-0" />
            <p className="eyebrow">{hero.eyebrow}</p>
          </div>

          <SplitHeading
            as="h1"
            intro
            id={`${hero.id}-heading`}
            className="mt-3 text-display font-extrabold text-ink"
          >
            {hero.h1}
          </SplitHeading>

          <p className="mt-3 text-gradient-brand font-display text-h3 font-bold">{hero.subline}</p>
          <p className="mt-3 max-w-md text-lead text-slate-text">{hero.body}</p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Magnetic className="w-full sm:w-auto">
              <Button asChild variant="brand" size="lg" className="w-full sm:w-auto">
                <a href={hero.primaryCta.href}>{hero.primaryCta.label}</a>
              </Button>
            </Magnetic>
            <Magnetic className="w-full sm:w-auto">
              <Button asChild variant="whatsapp" size="lg" className="w-full sm:w-auto">
                <a href={hero.secondaryCta.href} target="_blank" rel="noopener noreferrer">
                  <MessageCircleIcon aria-hidden="true" />
                  {hero.secondaryCta.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </Button>
            </Magnetic>
          </div>

          {/* Rating badges: the most persuasive element above the fold */}
          <ul className="mt-5 flex flex-wrap gap-3" aria-label="Patient ratings">
            <li>
              <RatingBadge label={hero.badges.google.label} href={googleHref} />
            </li>
            <li>
              <RatingBadge label={hero.badges.practo.label} href={hero.badges.practo.href} />
            </li>
          </ul>
        </div>
      </div>

      {/* Visual: photo + 3D tooth. In-flow card on small screens, full-bleed backdrop on lg. */}
      <div className="relative container-site -mt-2 pb-10 lg:static lg:mt-0 lg:max-w-none lg:p-0">
        <div className="relative lg:static">
          <div className="relative aspect-[4/5] overflow-hidden rounded-5xl shadow-glow md:aspect-[16/9] lg:absolute lg:inset-0 lg:-z-10 lg:aspect-auto lg:rounded-none lg:shadow-none">
            <HeroImage
              className="h-full w-full"
              imgClassName="object-cover lg:object-[75%_center]"
              sizes="100vw"
            />
            {/* Keeps the headline AA-legible over the photo on lg */}
            <div
              aria-hidden="true"
              className="absolute inset-0 hidden bg-[linear-gradient(90deg,var(--color-porcelain)_0%,rgb(247_250_252/0.92)_28%,rgb(247_250_252/0.4)_48%,transparent_66%)] lg:block"
            />
          </div>
          <div className="absolute -bottom-5 left-1/2 w-28 -translate-x-1/2 sm:right-8 sm:left-auto sm:translate-x-0 md:w-36 lg:right-[7%] lg:bottom-[12%] lg:w-60">
            <HeroToothLoader className="drop-shadow-2xl" />
          </div>
        </div>
      </div>
    </section>
  );
}
