/**
 * Metadata + JSON-LD builders (PROMPT.md › SEO). Owner: seo-qa.
 *
 * layout.tsx does `export const metadata = siteMetadata`, `export const viewport = siteViewport`
 * and renders <JsonLd /> (one @graph built by `buildJsonLd()`) first in <body>.
 *
 * Rules:
 *  - Every value comes from `src/content/site.ts`. Unknown facts there are `null`: the matching
 *    property is OMITTED here, never guessed (geo, Google URL, Sunday hours, ratings).
 *  - NAP strings are copied from `clinic` verbatim (no reformatting).
 *  - NO AggregateRating / Review markup: Google treats self-serving review markup on a local
 *    business as spam. Ratings are visible text + links only.
 */
import type { Metadata, Viewport } from "next";
import {
  anniversary,
  clinic,
  doctors,
  faq,
  hours,
  seo,
  services,
  socials,
  type Weekday,
} from "@/content/site";

/* ────────────────────────────────────────────────────────────────────────────
 * Shared constants
 * ──────────────────────────────────────────────────────────────────────────── */

/** Canonical home URL. `trailingSlash: true` in next.config, so the home URL ends in "/". */
export const SITE_URL = `${clinic.url}/`;

/**
 * Static OG/Twitter image, emitted at build time by `src/app/og-image.png/route.tsx`
 * as `out/og-image.png` (a real .png file, so static hosts send `Content-Type: image/png`).
 */
export const OG_IMAGE = {
  path: "/og-image.png",
  width: 1200,
  height: 630,
  type: "image/png",
  alt: seo.ogImageAlt,
} as const;

/** Icon files produced by brand in /public. Keep in sync with brand's exports. */
export const ICONS = {
  favicon: "/favicon.ico",
  svg: "/icon.svg",
  appleTouch: "/apple-touch-icon.png",
  pwa192: "/icons/icon-192.png",
  pwa512: "/icons/icon-512.png",
  maskable512: "/icons/icon-maskable-512.png",
} as const;

/** Full logo (outlined SVG) used for the schema.org `logo`. */
export const LOGO_PATH = "/brand/a2z-logo.svg";

/** Absolute URL on the production origin. */
export function absoluteUrl(path: string): string {
  return new URL(path, clinic.url).toString();
}

/**
 * Coordinates from site.ts, or null when unknown (TODO: confirm with clinic).
 * `clinic.geo` is the primary source; `seo.geo.position` ("lat,long" or "lat;long") is a fallback.
 */
export function getGeo(): { latitude: number; longitude: number } | null {
  if (clinic.geo) return clinic.geo;
  const position: string | null = seo.geo.position;
  if (!position) return null;
  const [lat, long] = position.split(/[;,]/).map((part) => Number(part.trim()));
  if (!Number.isFinite(lat) || !Number.isFinite(long)) return null;
  return { latitude: lat, longitude: long };
}

/* ────────────────────────────────────────────────────────────────────────────
 * Metadata API
 * ──────────────────────────────────────────────────────────────────────────── */

function geoMeta(): Record<string, string> {
  const meta: Record<string, string> = {
    "geo.region": seo.geo.region,
    "geo.placename": seo.geo.placename,
  };
  const geo = getGeo();
  if (geo) {
    meta["geo.position"] = `${geo.latitude};${geo.longitude}`;
    meta.ICBM = `${geo.latitude}, ${geo.longitude}`;
  }
  return meta;
}

const ogImage = {
  url: OG_IMAGE.path,
  width: OG_IMAGE.width,
  height: OG_IMAGE.height,
  type: OG_IMAGE.type,
  alt: OG_IMAGE.alt,
};

/**
 * Site-wide metadata (layout.tsx). Page-specific tags (title, description, canonical, robots,
 * Open Graph, Twitter) live in `homeMetadata` on the page itself, so the 404 page doesn't inherit
 * the home page's title, canonical and `index, follow` (it gets Next's own title + `noindex`).
 */
export const siteMetadata: Metadata = {
  metadataBase: new URL(clinic.url),
  applicationName: clinic.name,
  authors: [{ name: clinic.name, url: SITE_URL }],
  creator: clinic.name,
  publisher: clinic.name,
  category: "health",
  icons: {
    icon: [
      { url: ICONS.favicon, sizes: "32x32" },
      { url: ICONS.svg, type: "image/svg+xml" },
    ],
    apple: [{ url: ICONS.appleTouch, sizes: "180x180", type: "image/png" }],
  },
  // `<link rel="manifest" href="/manifest.webmanifest">` is added automatically by
  // src/app/manifest.ts, so `manifest` is not set here (it would duplicate the link).
  other: geoMeta(),
};

/** Home page metadata (src/app/page.tsx). */
export const homeMetadata: Metadata = {
  title: { absolute: seo.title },
  description: seo.description,
  keywords: [...seo.keywords],
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: seo.locale,
    siteName: clinic.name,
    url: "/",
    title: seo.title,
    description: seo.description,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    site: seo.twitterHandle,
    creator: seo.twitterHandle,
    title: seo.title,
    description: seo.description,
    images: [ogImage],
  },
};

export const siteViewport: Viewport = {
  themeColor: seo.themeColor,
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

/* ────────────────────────────────────────────────────────────────────────────
 * JSON-LD (one @graph, nodes linked by @id)
 * ──────────────────────────────────────────────────────────────────────────── */

export type JsonLdNode = Record<string, unknown>;

export const SCHEMA_IDS = {
  dentist: `${SITE_URL}#dentist`,
  website: `${SITE_URL}#website`,
  webpage: `${SITE_URL}#webpage`,
  breadcrumb: `${SITE_URL}#breadcrumb`,
  faq: `${SITE_URL}#faq`,
  logo: `${SITE_URL}#logo`,
  doctor: (id: string) => `${SITE_URL}#doctor-${id}`,
  service: (id: string) => `${SITE_URL}#service-${id}`,
} as const;

const DAY_NAMES: Record<Weekday, string> = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
  sun: "Sunday",
};

/** Both daily slots on confirmed days only. Sunday is added only once `hours.sunday` is set. */
function openingHoursSpecification(): JsonLdNode[] {
  const specs: JsonLdNode[] = hours.slots.map((slot) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: hours.days.map((day) => DAY_NAMES[day]),
    opens: slot.opens,
    closes: slot.closes,
  }));
  const sunday: readonly { opens: string; closes: string }[] | null = hours.sunday;
  for (const slot of sunday ?? []) {
    specs.push({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [DAY_NAMES.sun],
      opens: slot.opens,
      closes: slot.closes,
    });
  }
  return specs;
}

function sameAs(): string[] {
  const links: (string | null)[] = [
    socials.facebook.href,
    socials.twitter.href,
    socials.instagram.href,
    socials.practo.href,
    socials.google.href,
  ];
  return links.filter((href): href is string => typeof href === "string" && href.length > 0);
}

function dentistNode(): JsonLdNode {
  const geo = getGeo();
  const hasMap: string | null = clinic.maps.placeUrl ?? clinic.maps.directionsUrl;

  return {
    // MedicalClinic is added so `availableService` / `medicalSpecialty` are valid properties
    // (their schema.org domain is MedicalClinic / MedicalOrganization, not Dentist alone).
    "@type": ["Dentist", "MedicalClinic"],
    "@id": SCHEMA_IDS.dentist,
    name: clinic.name,
    legalName: clinic.legalName,
    slogan: clinic.tagline,
    ...(anniversary.openedYear !== null && { foundingDate: String(anniversary.openedYear) }),
    description: clinic.positioning,
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      "@id": SCHEMA_IDS.logo,
      url: absoluteUrl(LOGO_PATH),
      contentUrl: absoluteUrl(LOGO_PATH),
      caption: clinic.name,
    },
    image: {
      "@type": "ImageObject",
      url: absoluteUrl(OG_IMAGE.path),
      width: OG_IMAGE.width,
      height: OG_IMAGE.height,
      caption: OG_IMAGE.alt,
    },
    telephone: clinic.phone.display,
    email: clinic.email.address,
    priceRange: clinic.payment.priceRange,
    currenciesAccepted: clinic.payment.currency,
    paymentAccepted: clinic.payment.schema,
    address: {
      "@type": "PostalAddress",
      streetAddress: clinic.address.streetAddress,
      addressLocality: clinic.address.addressLocality,
      addressRegion: clinic.address.addressRegion,
      postalCode: clinic.address.postalCode,
      addressCountry: clinic.address.addressCountry,
    },
    ...(geo && {
      geo: { "@type": "GeoCoordinates", latitude: geo.latitude, longitude: geo.longitude },
    }),
    openingHoursSpecification: openingHoursSpecification(),
    ...(hasMap && { hasMap }),
    sameAs: sameAs(),
    areaServed: clinic.areaServed.map((name) => ({ "@type": "Place", name })),
    medicalSpecialty: [...seo.medicalSpecialty],
    availableService: services.map((service) => ({
      "@type": "MedicalProcedure",
      "@id": SCHEMA_IDS.service(service.id),
      name: service.name,
      alternateName: service.seoTitle,
      description: service.summary,
    })),
  };
}

function doctorNodes(): JsonLdNode[] {
  return doctors.map((doctor) => ({
    "@type": "Person",
    "@id": SCHEMA_IDS.doctor(doctor.id),
    name: doctor.name,
    jobTitle:
      doctor.role === "Specialist" ? doctor.specialty : `${doctor.role}, ${doctor.specialty}`,
    worksFor: { "@id": SCHEMA_IDS.dentist },
    // Only confirmed qualifications (site.ts: Dr. Mareeswari's BDS). null → omitted.
    ...(doctor.qualifications && {
      hasCredential: {
        "@type": "EducationalOccupationalCredential",
        credentialCategory: "degree",
        name: doctor.qualifications,
      },
    }),
  }));
}

function websiteNode(): JsonLdNode {
  return {
    "@type": "WebSite",
    "@id": SCHEMA_IDS.website,
    url: SITE_URL,
    name: clinic.name,
    description: seo.description,
    inLanguage: seo.htmlLang,
    publisher: { "@id": SCHEMA_IDS.dentist },
  };
}

function webpageNode(): JsonLdNode {
  return {
    "@type": "WebPage",
    "@id": SCHEMA_IDS.webpage,
    url: SITE_URL,
    name: seo.title,
    description: seo.description,
    inLanguage: seo.htmlLang,
    isPartOf: { "@id": SCHEMA_IDS.website },
    about: { "@id": SCHEMA_IDS.dentist },
    breadcrumb: { "@id": SCHEMA_IDS.breadcrumb },
    primaryImageOfPage: { "@type": "ImageObject", url: absoluteUrl(OG_IMAGE.path) },
  };
}

function breadcrumbNode(): JsonLdNode {
  return {
    "@type": "BreadcrumbList",
    "@id": SCHEMA_IDS.breadcrumb,
    itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: SITE_URL }],
  };
}

/** Question/answer text is site.ts `faq` verbatim, the same strings the visible FAQ renders. */
function faqNode(): JsonLdNode {
  return {
    "@type": "FAQPage",
    "@id": SCHEMA_IDS.faq,
    url: SITE_URL,
    isPartOf: { "@id": SCHEMA_IDS.webpage },
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

/** Every JSON-LD object for the home page: a single @graph document. */
export function buildJsonLd(): JsonLdNode[] {
  return [
    {
      "@context": "https://schema.org",
      "@graph": [
        dentistNode(),
        ...doctorNodes(),
        websiteNode(),
        webpageNode(),
        breadcrumbNode(),
        faqNode(),
      ],
    },
  ];
}

/** Serialises JSON-LD for a <script> tag. `<` is escaped (Next.js JSON-LD guide, XSS-safe). */
export function serializeJsonLd(data: JsonLdNode): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
