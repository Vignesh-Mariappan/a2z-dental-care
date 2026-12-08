/**
 * Reviews (server component). Header, rating chips and outbound links are static HTML;
 * the carousel is a client island. Google links / rating render only once confirmed (non-null).
 */
import { ExternalLink, MessageSquarePlus, Star } from "lucide-react";
import { reviewsSection, trust, ui } from "@/content/site";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";
import ReviewsCarousel from "./ReviewsCarousel";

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
        <Reveal className="max-w-2xl">
          <p className="eyebrow">{reviewsSection.eyebrow}</p>
          <h2 id={`${reviewsSection.id}-heading`} className="mt-3 text-h2 font-bold text-ink">
            {reviewsSection.heading}
          </h2>
          <ul className="mt-5 flex flex-wrap gap-2">
            <li className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 text-sm font-semibold text-ink shadow-glass">
              <Star className="size-4 fill-current text-brand-blue-700" aria-hidden="true" />
              {g.reviewCountLabel} {reviewsSection.googleChipSuffix}
              {g.rating !== null && <span> · {g.rating}</span>}
            </li>
            <li className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 text-sm font-semibold text-ink shadow-glass">
              <Star className="size-4 fill-current text-leaf-ink" aria-hidden="true" />
              {p.ratingLabel} {reviewsSection.practoChip.on} · {p.recommendPercent}%{" "}
              {reviewsSection.practoChip.recommend} · {p.patientStories}{" "}
              {reviewsSection.practoChip.stories}
            </li>
          </ul>
        </Reveal>

        <Reveal className="mt-8">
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
