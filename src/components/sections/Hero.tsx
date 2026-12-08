/**
 * Hero (owner: sections-a). Server component; only SplitHeading / Magnetic / HeroToothLoader hydrate.
 * The page's ONLY <h1>, and the LCP element: the text is in the static HTML and painted at once;
 * the photo and 3D tooth never block it. Mobile: text first, photo card below. ≥1024px: the
 * art-directed photo fills the right ~62% of the hero; the headline and 3D tooth sit on the light
 * left side. Below 640px the hero is deliberately lean: short eyebrow, no tagline, and both rating
 * badges on one row, so H1 + copy + CTAs + ratings fit in the first screen with room to breathe.
 */
import { ArrowRightIcon, ArrowUpRightIcon, MessageCircleIcon, StarIcon } from "lucide-react";
import { hero, trust } from "@/content/site";
import { HeroImage } from "@/components/media/HeroImage";
import { HeroToothLoader } from "@/components/three/HeroToothLoader";
import { Button } from "@/components/ui/button";
import { Magnetic } from "@/components/motion/Magnetic";
import { SplitHeading } from "@/components/motion/SplitHeading";

const isExternal = (href: string) => /^https?:\/\//.test(href);

interface RatingBadgeProps {
  label: string;
  /** Shown below 640px instead of `label`. */
  shortLabel: string;
  href: string | null;
  starred?: boolean;
}

/** Rating badge: a link when a URL is known, otherwise a plain (non-interactive) badge. */
function RatingBadge({ label, shortLabel, href, starred = true }: RatingBadgeProps) {
  const body = (
    <>
      {starred && (
        <span className="flex items-center gap-0.5 text-[#e8a317]" aria-hidden="true">
          <StarIcon className="size-4 fill-current" />
        </span>
      )}
      <span className="sm:hidden">{shortLabel}</span>
      <span className="hidden sm:inline">{label}</span>
      {href && (
        <ArrowUpRightIcon
          className="hidden size-4 text-brand-blue-700 sm:block"
          aria-hidden="true"
        />
      )}
    </>
  );
  const cls =
    "glass inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-2xl px-3 py-2 font-display text-[0.8125rem] font-semibold whitespace-nowrap text-ink sm:w-auto sm:justify-start sm:gap-2 sm:px-4 sm:text-sm";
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
          <p className="eyebrow">
            <span className="sm:hidden">{hero.eyebrowShort}</span>
            <span className="hidden sm:inline">{hero.eyebrow}</span>
          </p>

          {/* H1 capped at ~6.2em (always 3 lines) so the 3D tooth sits on the light background beside it */}
          <div className="mt-5 flex items-center gap-2 sm:mt-3 sm:gap-6">
            <SplitHeading
              as="h1"
              intro
              id={`${hero.id}-heading`}
              className="max-w-[6.2em] shrink-0 text-display leading-[1.1] font-extrabold text-ink sm:leading-(--text-display--line-height)"
            >
              {hero.h1}
            </SplitHeading>
            <div className="min-w-0 flex-1 sm:max-w-44 lg:w-48 lg:max-w-none lg:flex-none xl:w-60">
              <HeroToothLoader className="drop-shadow-[0_18px_30px_rgb(15_63_107/0.28)]" />
            </div>
          </div>

          {/* Tagline is decorative; hidden on phones so the facts (body) carry the space. */}
          <p className="mt-3 hidden text-gradient-brand font-display text-h3 font-bold sm:block">
            {hero.subline}
          </p>
          <p className="mt-5 max-w-md text-lead leading-relaxed text-pretty text-slate-text sm:mt-3 sm:leading-(--text-lead--line-height)">
            {hero.body}
          </p>

          {/* Phones: both CTAs side by side at the 44px touch size; ≥640px: full-size pills. */}
          <div className="mt-8 grid grid-cols-2 gap-2.5 sm:mt-6 sm:flex sm:items-center sm:gap-3">
            <Magnetic className="w-full sm:w-auto">
              <Button
                asChild
                variant="brand"
                size="lg"
                className="cta-attract h-11 w-full px-3 text-sm has-[>svg]:px-3 max-[359px]:px-2 max-[359px]:text-[0.8125rem] sm:h-13 sm:w-auto sm:px-7 sm:text-base sm:has-[>svg]:px-6"
              >
                <a href={hero.primaryCta.href}>
                  <span data-cta-shine aria-hidden="true" />
                  <span className="relative">{hero.primaryCta.label}</span>
                  <ArrowRightIcon
                    data-cta-arrow
                    className="relative hidden sm:block"
                    aria-hidden="true"
                  />
                </a>
              </Button>
            </Magnetic>
            <Magnetic className="w-full sm:w-auto">
              <Button
                asChild
                variant="whatsapp"
                size="lg"
                className="h-11 w-full gap-1.5 px-3 text-sm has-[>svg]:px-3 max-[359px]:px-2 max-[359px]:text-[0.8125rem] max-[359px]:has-[>svg]:px-2 sm:h-13 sm:w-auto sm:gap-2 sm:px-7 sm:text-base sm:has-[>svg]:px-6"
              >
                <a href={hero.secondaryCta.href} target="_blank" rel="noopener noreferrer">
                  <MessageCircleIcon className="size-4 sm:size-5" aria-hidden="true" />
                  {hero.secondaryCta.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </Button>
            </Magnetic>
          </div>

          {/* Rating badges: the most persuasive element above the fold */}
          <ul
            className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-5 sm:flex sm:flex-wrap sm:gap-3"
            aria-label="Patient ratings"
          >
            <li>
              <RatingBadge
                label={hero.badges.google.label}
                shortLabel={hero.badges.google.shortLabel}
                href={googleHref}
              />
            </li>
            <li>
              <RatingBadge
                label={hero.badges.practo.label}
                shortLabel={hero.badges.practo.shortLabel}
                href={hero.badges.practo.href}
              />
            </li>
          </ul>
        </div>
      </div>

      {/* Visual: photo. In-flow card on small screens; on lg it fills the right 55–62% of the hero,
          cropped so the face stays clear of the headline and tooth. */}
      <div className="relative container-site pb-10 lg:static lg:mt-0 lg:max-w-none lg:p-0">
        <div className="relative lg:static">
          <div className="photo-grade relative aspect-[4/5] overflow-hidden rounded-5xl max-lg:art-frame md:aspect-[16/9] lg:absolute lg:inset-y-0 lg:right-0 lg:left-[45%] lg:-z-10 lg:aspect-auto lg:rounded-none lg:[mask-image:linear-gradient(90deg,transparent,#000_35%)] lg:shadow-none xl:left-[38%]">
            <HeroImage
              className="h-full w-full"
              imgClassName="object-cover lg:object-[55%_center]"
              sizes="(min-width: 1024px) 62vw, 100vw"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
