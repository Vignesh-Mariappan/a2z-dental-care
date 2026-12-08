/**
 * Art-directed hero photo: 4:5 `hero-image-mobile` below 768px, 16:9 `hero-image` from 768px.
 * Not lazy. Lighthouse (QA run 1, mobile) measured this image as the LCP element, so it gets
 * fetchpriority="high" by default (PROMPT.md › IMAGE PIPELINE §4). Zero-JS server component.
 * Owner: lead.
 */
import { images } from "@/content/images.generated";
import { photos } from "@/content/site";
import { cn } from "@/lib/utils";
import { srcSet } from "./ResponsiveImage";

export interface HeroImageProps {
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  /** Override the default sizes ("100vw"). */
  sizes?: string;
}

const DESKTOP = "(min-width: 768px)";

export function HeroImage({
  className,
  imgClassName,
  priority = true,
  sizes = "100vw",
}: HeroImageProps) {
  const desktop = images["hero-image"];
  const mobile = images["hero-image-mobile"];

  return (
    <picture className={cn("relative block overflow-hidden", className)}>
      <source
        media={DESKTOP}
        type="image/avif"
        srcSet={srcSet("hero-image", "avif")}
        sizes={sizes}
        width={desktop.width}
        height={desktop.height}
      />
      <source
        media={DESKTOP}
        type="image/webp"
        srcSet={srcSet("hero-image", "webp")}
        sizes={sizes}
        width={desktop.width}
        height={desktop.height}
      />
      <source type="image/avif" srcSet={srcSet("hero-image-mobile", "avif")} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet("hero-image-mobile", "webp")} sizes={sizes} />
      <img
        src={`/images/hero-image-mobile-${mobile.widths[0]}.webp`}
        alt={photos.hero.alt}
        width={mobile.width}
        height={mobile.height}
        sizes={sizes}
        loading="eager"
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        className={cn("block h-full w-full bg-cover bg-center object-cover", imgClassName)}
        style={{ backgroundImage: `url(${mobile.blurDataURL})` }}
      />
    </picture>
  );
}

export default HeroImage;
