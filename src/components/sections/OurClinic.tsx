/**
 * Our clinic (server component with scroll animations). While flags.gallery is false (or no real photos exist) this is
 * a teaser with the dental-chair illustration; the bento gallery + lightbox is behind the flag.
 * Scroll animations added with GSAP for smooth fade + slide on scroll.
 */
import { ourClinic } from "@/content/site";
import OurClinicContent from "./OurClinicContent";

export default async function OurClinic() {
  // Build-time flag (inlined by next.config compiler.define): with the flag off the import is removed.
  const OurClinicGallery =
    process.env.A2Z_FLAG_GALLERY === "true" ? (await import("./OurClinicGallery")).default : null;
  const showGallery = OurClinicGallery !== null && ourClinic.gallery.length > 0;

  return (
    <section
      id={ourClinic.id}
      aria-labelledby={`${ourClinic.id}-heading`}
      className="container-site scroll-mt-20 section-y"
    >
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
        <OurClinicContent />

        {!showGallery && (
          <div>
            <div className="noise relative overflow-hidden rounded-[2rem] p-6 glass sm:p-10">
              <div className="absolute inset-0 -z-10 bg-aurora opacity-60" aria-hidden="true" />
              {/* eslint-disable-next-line @next/next/no-img-element -- SVG illustration */}
              <img
                src={ourClinic.illustration}
                alt={ourClinic.illustrationAlt}
                width={640}
                height={480}
                loading="lazy"
                decoding="async"
                className="mx-auto h-auto w-full max-w-lg"
              />
            </div>
          </div>
        )}
      </div>

      {showGallery && OurClinicGallery && (
        <div className="mt-12">
          <OurClinicGallery />
        </div>
      )}
    </section>
  );
}
