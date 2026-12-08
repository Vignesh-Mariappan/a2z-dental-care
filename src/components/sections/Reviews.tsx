/**
 * Reviews (server component). Header, rating scoreboard and outbound links are static HTML;
 * the carousel is a client island. Every number comes from `trust`; Google rating / links render
 * only once confirmed (non-null). No AggregateRating markup (PROMPT.md › SEO).
 */
import { ExternalLink, MessageSquarePlus, Star } from "lucide-react";
import { reviewsSection, trust, ui } from "@/content/site";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";
import ReviewsCarousel from "./ReviewsCarousel";

const sb = reviewsSection.scoreboard;

/** Whole stars only, shown only for a confirmed rating. */
function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex gap-0.5 text-[#f2b636]" aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={i < Math.round(rating) ? "size-5 fill-current" : "size-5 opacity-30"}
        />
      ))}
    </span>
  );
}

export default function Reviews() {
  const g = trust.google;
  const p = trust.practo;

  return (
    <section
      id={reviewsSection.id}
      aria-labelledby={`${reviewsSection.id}-heading`}
      className="relative scroll-mt-20 overflow-hidden section-y"
    >
      <div className="absolute inset-0 -z-10 bg-dot-grid opacity-60" aria-hidden="true" />
      <div className="container-site">
        <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-14">
          <Reveal className="max-w-2xl">
            <p className="eyebrow">{reviewsSection.eyebrow}</p>
            <h2 id={`${reviewsSection.id}-heading`} className="mt-3 text-h2 font-bold text-ink">
              {reviewsSection.heading}
            </h2>
            <p className="mt-4 max-w-lg text-lead text-pretty text-slate-text">
              {reviewsSection.intro}
            </p>
          </Reveal>

          {/* Rating scoreboard: the real Practo + Google numbers, big and scannable. */}
          <Reveal>
            <div className="relative isolate overflow-hidden rounded-4xl bg-ink p-6 text-white shadow-glow sm:p-7">
              <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-[radial-gradient(70%_80%_at_100%_0%,rgb(0_194_203/0.35),transparent_70%),radial-gradient(60%_70%_at_0%_100%,rgb(46_125_190/0.45),transparent_70%)]"
              />
              <h3 className="font-display text-xs font-semibold tracking-[0.18em] text-aqua uppercase">
                {sb.label}
              </h3>
              <div className="mt-4 flex flex-wrap items-end gap-x-4 gap-y-2">
                <p className="font-display text-6xl leading-none font-extrabold tracking-tight">
                  {p.ratingLabel}
                </p>
                <div className="pb-1">
                  <Stars rating={p.rating} />
                  <p className="mt-1 text-sm font-semibold text-white/80">{sb.practo}</p>
                </div>
              </div>
              <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-white/10 pt-5">
                <div>
                  <dt className="sr-only">{sb.recommend}</dt>
                  <dd className="font-display text-2xl font-bold">{p.recommendPercent}%</dd>
                  <dd aria-hidden="true" className="mt-0.5 text-xs text-white/70">
                    {sb.recommend}
                  </dd>
                </div>
                <div>
                  <dt className="sr-only">{sb.stories}</dt>
                  <dd className="font-display text-2xl font-bold">{p.patientStories}</dd>
                  <dd aria-hidden="true" className="mt-0.5 text-xs text-white/70">
                    {sb.stories}
                  </dd>
                </div>
                <div>
                  <dt className="sr-only">{sb.google}</dt>
                  <dd className="font-display text-2xl font-bold">
                    {g.reviewCountLabel}
                    {g.rating !== null && <span className="text-base"> · {g.rating}</span>}
                  </dd>
                  <dd aria-hidden="true" className="mt-0.5 text-xs text-white/70">
                    {sb.google}
                  </dd>
                </div>
              </dl>
            </div>
          </Reveal>
        </div>

        <Reveal className="mt-10">
          <ReviewsCarousel />
        </Reveal>

        <Reveal className="mt-8 flex flex-wrap gap-3">
          {g.reviewsUrl && (
            <Button asChild variant="brand">
              <a href={g.reviewsUrl} target="_blank" rel="noopener noreferrer">
                {reviewsSection.readAllCta}
                <ExternalLink aria-hidden="true" />
                <span className="sr-only"> {ui.newTabNote}</span>
              </a>
            </Button>
          )}
          <Button asChild variant="glass">
            <a href={p.url} target="_blank" rel="noopener noreferrer">
              {reviewsSection.practoCta}
              <ExternalLink aria-hidden="true" />
              <span className="sr-only"> {ui.newTabNote}</span>
            </a>
          </Button>
          {g.writeReviewUrl && (
            <Button asChild variant="whatsapp">
              <a href={g.writeReviewUrl} target="_blank" rel="noopener noreferrer">
                <MessageSquarePlus aria-hidden="true" />
                {reviewsSection.leaveReviewCta}
                <span className="sr-only"> {ui.newTabNote}</span>
              </a>
            </Button>
          )}
        </Reveal>
      </div>
    </section>
  );
}
