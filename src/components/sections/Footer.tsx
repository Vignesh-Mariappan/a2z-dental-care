/**
 * Footer (server component). White logo, tagline, NAP in <address> (character-for-character from
 * `clinic`), hours, treatments, socials (null links skipped), © year and outlined wordmark.
 */
import { Mail, MapPin, Phone, Stethoscope, Star } from "lucide-react";
import type { ReactNode } from "react";
import { clinic, footer, hours, sectionIds, services, socials, ui } from "@/content/site";
import Logo from "@/components/brand/Logo";
import { FooterCopyright, FooterWordmark } from "./FooterBits";

const svgProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  className: "size-5",
  "aria-hidden": true,
} as const;

const icons: Record<keyof typeof socials, ReactNode> = {
  facebook: (
    <svg {...svgProps}>
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  ),
  twitter: (
    <svg {...svgProps}>
      <path d="M4 4l16 16M20 4 4 20" />
    </svg>
  ),
  instagram: (
    <svg {...svgProps}>
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17.5 6.5h.01" />
    </svg>
  ),
  practo: <Stethoscope className="size-5" aria-hidden="true" />,
  google: <Star className="size-5" aria-hidden="true" />,
};

const linkCls =
  "tap-target inline-flex items-center text-white/75 underline-offset-4 transition-colors hover:text-white hover:underline";

export default function Footer() {
  const socialLinks = (Object.keys(socials) as (keyof typeof socials)[]).flatMap((key) => {
    const s = socials[key];
    return s.href ? [{ key, label: s.label, href: s.href }] : [];
  });

  return (
    <footer className="relative overflow-hidden bg-ink pb-24 text-white md:pb-0">
      <div className="absolute inset-0 bg-aurora opacity-20" aria-hidden="true" />
      <div className="relative container-site pt-16 pb-6 sm:pt-20">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <Logo variant="white" className="h-14" />
            <p className="mt-4 font-display text-lg font-semibold">{clinic.tagline}</p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/70">{footer.blurb}</p>
          </div>

          <nav aria-label={footer.servicesHeading}>
            <h2 className="font-display text-sm font-bold tracking-wider text-teal uppercase">
              {footer.servicesHeading}
            </h2>
            <ul className="mt-3">
              {services.map((s) => (
                <li key={s.id}>
                  <a href={`#${sectionIds.services}`} className={linkCls}>
                    {s.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="font-display text-sm font-bold tracking-wider text-teal uppercase">
              {footer.hoursHeading}
            </h2>
            <ul className="mt-3 space-y-1 text-sm text-white/75">
              <li className="font-semibold text-white">{hours.daysLabel}</li>
              {hours.slots.map((s) => (
                <li key={s.label}>{s.label}</li>
              ))}
              <li className="pt-2">{hours.sundayFallbackLabel}</li>
              <li>{hours.emergency}</li>
            </ul>
          </div>

          <div>
            <h2 className="font-display text-sm font-bold tracking-wider text-teal uppercase">
              {footer.contactHeading}
            </h2>
            <address className="mt-3 text-sm leading-relaxed text-white/75 not-italic">
              <span className="flex gap-2">
                <MapPin className="mt-0.5 size-4 shrink-0 text-teal" aria-hidden="true" />
                <span>
                  <span className="block font-semibold text-white">{clinic.name}</span>
                  {clinic.address.full}
                </span>
              </span>
              <a href={clinic.phone.tel} className={`${linkCls} gap-2`}>
                <Phone className="size-4 text-teal" aria-hidden="true" />
                {clinic.phone.display}
              </a>
              <br />
              <a href={clinic.email.mailto} className={`${linkCls} gap-2 break-all`}>
                <Mail className="size-4 shrink-0 text-teal" aria-hidden="true" />
                {clinic.email.address}
              </a>
            </address>

            <h2 className="mt-6 font-display text-sm font-bold tracking-wider text-teal uppercase">
              {footer.socialHeading}
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {socialLinks.map((s) => (
                <li key={s.key}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer me"
                    aria-label={`${s.label} ${ui.newTabNote}`}
                    className="grid tap-target place-items-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-white/40 hover:bg-white/10 hover:text-white"
                  >
                    {icons[s.key]}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6 text-sm text-white/60">
          <FooterCopyright />
        </div>
        <FooterWordmark />
      </div>
    </footer>
  );
}
