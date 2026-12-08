/**
 * <picture> with AVIF → WebP sources from the build-time pipeline (scripts/optimize-images.mjs).
 * Zero-JS server component: explicit width/height (no CLS), blur placeholder painted behind
 * the image, lazy by default. Owner: lead.
 *
 *   <ResponsiveImage name="about-care" alt={about.photo.alt}
 *     sizes="(min-width: 1024px) 50vw, 100vw" className="rounded-3xl" />
 *
 * Typical `sizes`: full-bleed "100vw"; half-width "(min-width: 1024px) 50vw, 100vw";
 * cards "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw".
 */
import type { CSSProperties } from "react";
import { images, type GeneratedImageName } from "@/content/images.generated";
import { cn } from "@/lib/utils";

export interface ResponsiveImageProps {
  name: GeneratedImageName;
  alt: string;
  /** Required: tells the browser which width to fetch. */
  sizes: string;
  className?: string;
  imgClassName?: string;
  /** Above-the-fold LCP image only: eager + fetchpriority=high. */
  priority?: boolean;
  style?: CSSProperties;
}

export const srcSet = (name: GeneratedImageName, ext: "avif" | "webp") =>
  images[name].widths.map((w) => `/images/${name}-${w}.${ext} ${w}w`).join(", ");

export function ResponsiveImage({
  name,
  alt,
  sizes,
  className,
  imgClassName,
  priority = false,
  style,
}: ResponsiveImageProps) {
  const img = images[name];
  const fallbackWidth = img.widths.find((w) => w >= 768) ?? img.widths.at(-1)!;

  return (
    <picture
      className={cn("relative block overflow-hidden bg-cover bg-center", className)}
      style={{ aspectRatio: img.aspectRatio, backgroundImage: `url(${img.blurDataURL})`, ...style }}
    >
      <source type="image/avif" srcSet={srcSet(name, "avif")} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet(name, "webp")} sizes={sizes} />
      <img
        src={`/images/${name}-${fallbackWidth}.webp`}
        alt={alt}
        width={img.width}
        height={img.height}
        sizes={sizes}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        className={cn("block h-full w-full object-cover", imgClassName)}
      />
    </picture>
  );
}

export default ResponsiveImage;
