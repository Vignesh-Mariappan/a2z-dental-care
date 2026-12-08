/**
 * Art-directed hero photo: 4:5 `hero-smile-mobile` below 768px, 16:9 `hero-smile` from 768px.
 * Not lazy. By design the H1 is the LCP element, so `priority` stays off unless Lighthouse
 * shows this image as LCP. Zero-JS server component. Owner: lead.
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
  priority = false,
  sizes = "100vw",
}: HeroImageProps) {
  const desktop = images["hero-smile"];
  const mobile = images["hero-smile-mobile"];

  return (
    <picture className={cn("relative block overflow-hidden", className)}>
      <source
        media={DESKTOP}
        type="image/avif"
        srcSet={srcSet("hero-smile", "avif")}
        sizes={sizes}
        width={desktop.width}
        height={desktop.height}
      />
      <source
        media={DESKTOP}
        type="image/webp"
        srcSet={srcSet("hero-smile", "webp")}
        sizes={sizes}
        width={desktop.width}
        height={desktop.height}
      />
      <source type="image/avif" srcSet={srcSet("hero-smile-mobile", "avif")} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet("hero-smile-mobile", "webp")} sizes={sizes} />
      <img
        src={`/images/hero-smile-mobile-${mobile.widths[0]}.webp`}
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
