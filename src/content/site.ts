/**
 * A2Z Dental Care: SINGLE SOURCE OF TRUTH for every word and fact on the site.
 *
 * Rules (PROMPT.md › NON-NEGOTIABLE RULES):
 *  - Only facts from PROMPT.md › CONTENT. Never invent ratings, years, degrees, prices, reviews.
 *  - Unknown facts are `null` (or flagged `todo: true`) with a `TODO: confirm with clinic` comment.
 *    Components must render nothing (or a safe fallback) for `null`, never a made-up value.
 *  - Ratings / review counts live ONLY in `trust` so they can be updated in one place.
 *  - NAP (name, address, phone) must be used character-for-character from `clinic`.
 *
 * Owner: lead. Need a new field? Message lead.
 */

/* ────────────────────────────────────────────────────────────────────────────
 * Types
 * ──────────────────────────────────────────────────────────────────────────── */

export type ServiceId =
  | "invisalign"
  | "dental-implants"
  | "root-canal-treatment"
  | "emergency-care"
  | "comprehensive-care"
  | "teeth-whitening"
  | "tooth-extraction"
  | "periodontics"
  | "kids-dentistry";

export type DoctorSpecialtyFilter =
  "surgery" | "orthodontics" | "prosthodontics" | "pediatric" | "periodontics";

/** Keys of the generated photo manifest (`src/content/images.generated.ts`). */
export type PhotoName = "about-care";

export interface Photo {
  name: PhotoName;
  /** Describes the image + natural location context. Lifestyle only: never "patient", "doctor" or "result". */
  alt: string;
}

export interface Link {
  label: string;
  href: string;
}

export interface Service {
  id: ServiceId;
  /** Display name, e.g. "Dental Implants". */
  name: string;
  /** Keyword-rich title for dialogs / schema, e.g. "Dental implants in Pallikaranai". */
  seoTitle: string;
  /** One-liner (card). Verbatim facts from PROMPT.md. */
  summary: string;
  /** Dialog body. Composed ONLY from facts in PROMPT.md; no invented claims. */
  description: string;
  /** Custom SVG illustration (owned by brand), in /public/illustrations. */
  illustration: string;
}

export interface Doctor {
  id: string;
  name: string;
  /** Two-letter monogram for gradient-ring avatars (no photos until supplied). */
  initials: string;
  role: string;
  specialty: string;
  filter: DoctorSpecialtyFilter | null;
  /** null = not yet confirmed by clinic. Only Dr. Mareeswari's BDS is confirmed. */
  qualifications: string | null;
  experienceYears: number | null;
  featured: boolean;
  /** Real photo path once supplied. TODO: confirm with clinic. */
  photo: string | null;
}

export interface Review {
  author: string;
  source: "google";
  /** Short paraphrased gist for internal reference. NOT rendered as a quote. */
  gist: string;
  /** Verbatim review text from Google. null until pasted. Render only when non-null. */
  text: string | null;
  /** Star rating from that review. null until confirmed. */
  rating: number | null;
  url: string | null;
}

export interface FaqItem {
  id: string;
  question: string;
  /** Plain text: also used verbatim in FAQPage JSON-LD. */
  answer: string;
  /** true when the answer contains an unconfirmed fact. */
  todo?: boolean;
}

export type Weekday = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

export interface TimeSlot {
  /** 24h "HH:MM" in IST (Asia/Kolkata). */
  opens: string;
  closes: string;
  label: string;
}

/* ────────────────────────────────────────────────────────────────────────────
 * Clinic: NAP. Keep character-for-character identical everywhere.
 * ──────────────────────────────────────────────────────────────────────────── */

/**
 * Prefilled text for every generic WhatsApp CTA (Hero, Contact, Booking, floating bar).
 * wa.me puts it in the chat input; the visitor only presses send.
 * The booking form sends its own structured message instead (see `src/lib/whatsapp.ts`).
 */
const whatsappNumber = "918939596662";
const whatsappPrefill = "Thanks for choosing A2Z Dental Care, how we can assist you?";
const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappPrefill)}`;

export const clinic = {
  name: "A2Z Dental Care",
  legalName: "A2Z Dental Care",
  tagline: "Exceptional Dentistry. Extraordinary Smiles.",
  positioning:
    "The best affordable dental clinic in Pallikaranai: expert specialists, gentle care, budget-friendly prices.",
  url: "https://www.a2zdentalcare.net",

  address: {
    /** EXACT string. Render this for NAP; do not rebuild it from parts. */
    full: "#199, Velachery Main Road, Oil Mill Stop, Opp. Reliance Trends, Pallikaranai, Chennai – 600100, Tamil Nadu, India",
    /** Display lines (joined they must equal `full`). */
    lines: [
      "#199, Velachery Main Road, Oil Mill Stop,",
      "Opp. Reliance Trends, Pallikaranai,",
      "Chennai – 600100, Tamil Nadu, India",
    ],
    /** schema.org PostalAddress parts (PROMPT.md › SEO › JSON-LD). */
    streetAddress: "#199, Velachery Main Road, Opp. Reliance Trends",
    landmark: "Oil Mill Stop, Opp. Reliance Trends",
    addressLocality: "Pallikaranai",
    city: "Chennai",
    addressRegion: "Tamil Nadu",
    postalCode: "600100",
    addressCountry: "IN",
  },

  phone: {
    display: "+91 89395 96662",
    e164: "+918939596662",
    tel: "tel:+918939596662",
  },
  whatsapp: {
    display: "+91 89395 96662",
    number: whatsappNumber,
    /** Generic CTA link, with `prefill` already in the chat input. */
    prefill: whatsappPrefill,
    url: whatsappUrl,
  },
  email: {
    address: "a2zdentalcaree@gmail.com",
    mailto: "mailto:a2zdentalcaree@gmail.com",
  },

  /** TODO: confirm with clinic: lat/long from the Google Maps pin. */
  geo: null as { latitude: number; longitude: number } | null,

  maps: {
    /** Search-based link works without coordinates. Swap for the place URL when known. */
    directionsUrl:
      "https://www.google.com/maps/dir/?api=1&destination=A2Z+Dental+Care%2C+Velachery+Main+Road%2C+Pallikaranai%2C+Chennai+600100",
    /** Keyless embed by query; loaded only after the user clicks the facade. */
    embedUrl:
      "https://www.google.com/maps?q=A2Z+Dental+Care,+Velachery+Main+Road,+Pallikaranai,+Chennai+600100&output=embed",
    /** TODO: confirm with clinic: exact Google Business Profile URL (used for schema hasMap). */
    placeUrl: null as string | null,
  },

  areaServed: [
    "Pallikaranai",
    "Velachery",
    "Medavakkam",
    "Perumbakkam",
    "Narayanapuram",
    "Chennai",
  ],

  facilities: ["In-house dental imaging (X-ray)", "Comfortable waiting area", "Sedation options"],

  payment: {
    accepted: ["Cash", "Credit cards", "Debit cards"],
    /** schema.org paymentAccepted string (PROMPT.md › SEO). */
    schema: "Cash, Credit Card, Debit Card",
    currency: "INR",
    priceRange: "₹",
    /** TODO: confirm with clinic: UPI / GPay accepted? Keep null until confirmed. */
    upi: null as boolean | null,
  },

  consultationFee: {
    amount: 300,
    display: "₹300",
    source: "Practo",
    /** TODO: confirm with clinic: current consultation fee. */
    todo: true,
  },
} as const;

/* ────────────────────────────────────────────────────────────────────────────
 * Hours: IST (Asia/Kolkata)
 * ──────────────────────────────────────────────────────────────────────────── */

export const hours = {
  timeZone: "Asia/Kolkata",
  slots: [
    { opens: "10:00", closes: "13:30", label: "10:00 AM – 1:30 PM" },
    { opens: "17:30", closes: "21:00", label: "5:30 PM – 9:00 PM" },
  ] satisfies readonly TimeSlot[],
  display: "10:00 AM – 1:30 PM and 5:30 PM – 9:00 PM",
  /** Days with the slots above. Mon–Sat confirmed as daily slots. */
  days: ["mon", "tue", "wed", "thu", "fri", "sat"] satisfies readonly Weekday[],
  daysLabel: "Monday – Saturday",
  /**
   * TODO: confirm with clinic: open on Sunday? Must match the Google Business Profile exactly.
   * null = unknown → UI shows "Call to confirm Sunday hours", schema omits Sunday.
   */
  sunday: null as TimeSlot[] | null,
  sundayFallbackLabel: "Sunday: please call to confirm",
  emergency: "Emergency care, with extended hours on request.",
} as const;

/* ────────────────────────────────────────────────────────────────────────────
 * Trust / social proof: the ONLY place ratings and counts live
 * ──────────────────────────────────────────────────────────────────────────── */

export const trust = {
  google: {
    reviewCount: 400,
    reviewCountLabel: "400+",
    /** TODO: confirm with clinic: exact current Google rating. Do not display until set. */
    rating: null as number | null,
    /** TODO: confirm with clinic: Google Maps / reviews URL. */
    reviewsUrl: null as string | null,
    /** TODO: confirm with clinic: "write a review" URL (g.page/r/.../review). */
    writeReviewUrl: null as string | null,
  },
  practo: {
    rating: 5.0,
    ratingLabel: "5.0",
    recommendPercent: 99,
    patientStories: 185,
    url: "https://www.practo.com/chennai/clinic/a2z-dental-care-pallikaranai",
  },
  experience: {
    doctor: "Dr. Mareeswari",
    years: 18,
    label: "18+",
  },
  specialists: 8,
  /** Use as small "Patients love" chips. NEVER as fabricated quotes. */
  patientsLove: [
    "Friendly, patient explanations",
    "Little or no pain",
    "Good value for money",
    "On-time appointments",
    "Minimal waiting",
    "Follow-up calls after treatment",
    "Excellent hygiene",
  ],
} as const;

/* ────────────────────────────────────────────────────────────────────────────
 * Socials
 * ──────────────────────────────────────────────────────────────────────────── */

export const socials = {
  facebook: { label: "Facebook", href: "https://www.facebook.com/a2zdentalcarepallikaranai" },
  twitter: {
    label: "X (Twitter)",
    href: "https://www.twitter.com/A2ZDentalCaree",
    handle: "@A2ZDentalCaree",
  },
  instagram: { label: "Instagram", href: "https://www.instagram.com/a2zdentalcare/" },
  practo: {
    label: "Practo",
    href: "https://www.practo.com/chennai/clinic/a2z-dental-care-pallikaranai",
  },
  /** TODO: confirm with clinic: Google Business Profile URL. Hide the link while null. */
  google: { label: "Google", href: null as string | null },
} as const;

/* ────────────────────────────────────────────────────────────────────────────
 * Navigation
 * ──────────────────────────────────────────────────────────────────────────── */

/** Section ids are the contract between Nav, page.tsx and each section's root `id`. */
export const sectionIds = {
  hero: "home",
  anniversary: "anniversary",
  stats: "stats",
  marquee: "highlights",
  about: "about",
  whyChooseUs: "why-us",
  services: "services",
  smileTransform: "smile-transformations",
  doctors: "doctors",
  reviews: "reviews",
  ourClinic: "our-clinic",
  faq: "faq",
  booking: "book",
  contact: "contact",
} as const;

export const nav = {
  skipLink: "Skip to main content",
  links: [
    { label: "About", href: `#${sectionIds.about}` },
    { label: "Treatments", href: `#${sectionIds.services}` },
    { label: "Doctors", href: `#${sectionIds.doctors}` },
    { label: "Reviews", href: `#${sectionIds.reviews}` },
    { label: "FAQ", href: `#${sectionIds.faq}` },
    { label: "Contact", href: `#${sectionIds.contact}` },
  ] satisfies readonly Link[],
  cta: { label: "Book Appointment", href: `#${sectionIds.booking}` },
  menuLabel: "Open menu",
  closeLabel: "Close menu",
} as const;

/* ────────────────────────────────────────────────────────────────────────────
 * Photos (lifestyle only: never labelled as patients, doctors or results)
 * ──────────────────────────────────────────────────────────────────────────── */

export const photos = {
  aboutCare: {
    name: "about-care",
    alt: "Gloved hands arranging sterilised dental instruments on a tray, showing hygienic dental care in Pallikaranai",
  },
} as const satisfies Record<string, Photo>;

/* ────────────────────────────────────────────────────────────────────────────
 * Sections
 * ──────────────────────────────────────────────────────────────────────────── */

export const hero = {
  id: sectionIds.hero,
  eyebrow: "Specialist dental clinic · Pallikaranai, Chennai",
  /** Mobile (<640px) eyebrow: the H1 already names the locality, so don't repeat it. */
  eyebrowShort: "Specialist dental clinic",
  /** The page's ONLY H1. SEO-critical; LCP element. */
  h1: "Best Dental Clinic in Pallikaranai",
  subline: "Exceptional Dentistry. Extraordinary Smiles.",
  body: "Expert specialists, gentle care and budget-friendly prices. Consultation from ₹300.",
  primaryCta: { label: "Book Appointment", href: `#${sectionIds.booking}` },
  secondaryCta: { label: "WhatsApp Us", href: whatsappUrl },
  /** Rating badges (directly under CTAs). Values come from `trust`. */
  badges: {
    google: {
      label: "400+ Google reviews",
      /** Mobile (<640px): both badges must fit on one row at 360px. */
      shortLabel: "400+ on Google",
      /** Falls back to the reviews section until the Google URL is confirmed. */
      href: `#${sectionIds.reviews}`,
    },
    practo: {
      label: "5.0 on Practo · 99% recommend",
      shortLabel: "5.0 on Practo",
      href: "https://www.practo.com/chennai/clinic/a2z-dental-care-pallikaranai",
    },
  },
  toothPoster: "/illustrations/hero-tooth-poster.svg",
} as const;

/** Clinic milestone band, directly below the hero. Confirmed by the owner: 8 years (Dec 2026). */
const anniversaryYears = 8;

export const anniversary = {
  id: sectionIds.anniversary,
  /** Completed years of the clinic's run. Update each anniversary. */
  years: anniversaryYears,
  /**
   * TODO: confirm with clinic: the year the clinic opened. When set, the eyebrow reads
   * "Since {year}" and the Dentist JSON-LD gets `foundingDate`. Keep null until confirmed.
   */
  openedYear: null as number | null,
  eyebrow: `Celebrating ${anniversaryYears} years`,
  heading: `${anniversaryYears} years of caring for smiles in Pallikaranai`,
  body: "Thank you to every patient who has trusted us with their smile. Here's to many more years of gentle, budget-friendly dental care on Velachery Main Road.",
  signoff: "With gratitude, the A2Z Dental Care team",
  yearsLabel: "Years",
} as const;

export const stats = {
  id: sectionIds.stats,
  heading: "A2Z Dental Care in numbers",
  /** ONLY these four real numbers (PROMPT.md › Stats band). */
  items: [
    { value: 400, prefix: "", suffix: "+", label: "Google reviews" },
    { value: 18, prefix: "", suffix: "+", label: "Years of experience", note: "Dr. Mareeswari" },
    { value: 8, prefix: "", suffix: "", label: "Specialist doctors" },
    { value: 300, prefix: "₹", suffix: "", label: "Consultation", todo: true },
  ],
} as const;

export const marquee = {
  id: sectionIds.marquee,
  heading: "Our treatments and what patients love",
  patientsLoveLabel: "Patients love",
  pauseLabel: "Pause scrolling text",
  playLabel: "Play scrolling text",
  // Row 1 = service names (from `services`), row 2 = trust.patientsLove.
} as const;

export const about = {
  id: sectionIds.about,
  eyebrow: "About A2Z Dental Care",
  heading: "A budget-friendly dental clinic in Pallikaranai with specialist care",
  paragraphs: [
    "We want to set a new standard of patient care and make every treatment a positive experience from start to finish.",
    "Your options are explained in plain language, treatment moves at your pace, and a friendly team answers your questions at every stage.",
    "Quality specialist dentistry at budget-friendly prices, with 8 specialist doctors under one roof on Velachery Main Road.",
  ],
  highlights: ["In-house dental imaging (X-ray)", "Sedation options", "Comfortable waiting area"],
  photo: photos.aboutCare,
} as const;

export const whyChooseUs = {
  id: sectionIds.whyChooseUs,
  eyebrow: "Why A2Z",
  heading: "Why patients choose us as the best dental clinic in Pallikaranai",
  items: [
    {
      id: "specialists",
      title: "Recognised specialists",
      body: "Experienced, highly professional, recognised specialists.",
      icon: "award",
      highlight: false,
    },
    {
      id: "technology",
      title: "Minimally invasive, high-tech",
      body: "High-tech, minimally invasive techniques with in-house dental imaging.",
      icon: "scan",
      highlight: false,
    },
    {
      id: "team",
      title: "A friendly team",
      body: "A dedicated team and a friendly environment.",
      icon: "users",
      highlight: false,
    },
    {
      id: "sedation",
      title: "Sedation for comfort",
      body: "Sedation options for your comfort.",
      icon: "heart",
      highlight: false,
    },
    {
      id: "budget",
      title: "Budget-friendly",
      body: "Consultation from ₹300, with transparent treatment plans.",
      icon: "wallet",
      /** Visually highlighted card (PROMPT.md › Why choose us). */
      highlight: true,
    },
    {
      id: "on-time",
      title: "On time, with follow-up",
      body: "On-time appointments and follow-up after treatment.",
      icon: "clock",
      highlight: false,
    },
  ],
} as const;

export const services: readonly Service[] = [
  {
    id: "invisalign",
    name: "Invisalign",
    seoTitle: "Invisalign in Pallikaranai",
    summary: "Clear aligners that move teeth while you keep brushing and flossing normally.",
    description:
      "Invisalign in Pallikaranai: clear aligners that gradually move your teeth while you keep brushing and flossing normally. Book a consultation to find out if aligners are right for you.",
    illustration: "/illustrations/service-invisalign.svg",
  },
  {
    id: "dental-implants",
    name: "Dental Implants",
    seoTitle: "Dental implants in Pallikaranai",
    summary: "Permanent replacement for missing teeth or teeth too decayed to restore.",
    description:
      "Dental implants in Pallikaranai: a permanent replacement for missing teeth, or for teeth too decayed to restore. Your specialist explains every option in plain language before you decide.",
    illustration: "/illustrations/service-dental-implants.svg",
  },
  {
    id: "root-canal-treatment",
    name: "Root Canal Treatment",
    seoTitle: "Root canal treatment in Pallikaranai",
    summary: "Saves severely decayed or infected teeth.",
    description:
      "Root canal treatment in Pallikaranai saves severely decayed or infected teeth. Treatment moves at your pace, with sedation options available for your comfort.",
    illustration: "/illustrations/service-root-canal-treatment.svg",
  },
  {
    id: "emergency-care",
    name: "Emergency Care",
    seoTitle: "Emergency dentist in Pallikaranai",
    summary: "Urgent relief from dental pain, with the team staying late when needed.",
    description:
      "Emergency dental care in Pallikaranai: urgent relief from dental pain, with the team staying late when needed. Extended hours are available on request. Call or WhatsApp +91 89395 96662.",
    illustration: "/illustrations/service-emergency-care.svg",
  },
  {
    id: "comprehensive-care",
    name: "Comprehensive Care",
    seoTitle: "Comprehensive dental care in Pallikaranai",
    summary: "Routine cleanings that remove plaque and bacteria to prevent gum disease.",
    description:
      "Comprehensive dental care in Pallikaranai: routine cleanings that remove plaque and bacteria to help prevent gum disease, with in-house dental imaging when needed.",
    illustration: "/illustrations/service-comprehensive-care.svg",
  },
  {
    id: "teeth-whitening",
    name: "Teeth Whitening",
    seoTitle: "Teeth whitening in Pallikaranai",
    summary: "Non-invasive whitening in about an hour.",
    description:
      "Teeth whitening in Pallikaranai: a non-invasive whitening treatment that takes about an hour.",
    illustration: "/illustrations/service-teeth-whitening.svg",
  },
  {
    id: "tooth-extraction",
    name: "Tooth Extraction",
    seoTitle: "Tooth extraction in Pallikaranai",
    summary: "Including impacted wisdom teeth, sometimes to protect neighbouring teeth.",
    description:
      "Tooth extraction in Pallikaranai, including impacted wisdom teeth. Sometimes a tooth is removed to protect the neighbouring teeth. Sedation options are available for your comfort.",
    illustration: "/illustrations/service-tooth-extraction.svg",
  },
  {
    id: "periodontics",
    name: "Periodontics",
    seoTitle: "Gum treatment (periodontics) in Pallikaranai",
    summary: "Advanced gum treatment with a personalised gum-care plan.",
    description:
      "Periodontics in Pallikaranai: advanced gum treatment with a personalised gum-care plan from our periodontist.",
    illustration: "/illustrations/service-periodontics.svg",
  },
  {
    id: "kids-dentistry",
    name: "Kids Dentistry",
    seoTitle: "Kids dentist in Pallikaranai",
    summary: "Gentle dental care from infancy through the teenage years.",
    description:
      "Kids dentist in Pallikaranai: gentle dental care from infancy through the teenage years, with our pedodontist (children's dentist).",
    illustration: "/illustrations/service-kids-dentistry.svg",
  },
] as const;

export const servicesSection = {
  id: sectionIds.services,
  eyebrow: "Treatments",
  heading: "Affordable dental treatments in Pallikaranai",
  intro:
    "Nine specialist treatments under one roof, with consultation from ₹300 and transparent treatment plans.",
  cardCta: "Learn more",
  dialogCta: "Book this treatment",
} as const;

export const smileTransform = {
  id: sectionIds.smileTransform,
  eyebrow: "Smile transformations",
  heading: "Smile transformations",
  /** Feature-flagged OFF (flags.beforeAfter) until real, consented patient photos exist. */
  cases: [] as { id: string; title: string; before: string; after: string; alt: string }[],
  sliderLabel: "Drag to compare before and after",
  consentNote: "Shared with the patient's written consent.",
  labels: { before: "Before", after: "After", placeholder: "Photo placeholder" },
} as const;

export const doctors: readonly Doctor[] = [
  {
    id: "mareeswari",
    name: "Dr. Mareeswari",
    initials: "M",
    role: "Clinical Head",
    specialty: "Cosmetic & Aesthetic Dentist",
    filter: null,
    qualifications: "BDS",
    experienceYears: 18,
    featured: true,
    photo: null, // TODO: confirm with clinic: real photo
    // TODO: confirm with clinic before using "previously practised in the UK".
  },
  {
    id: "vigildev",
    name: "Dr. VigilDev",
    initials: "V",
    role: "Specialist",
    specialty: "Oral & Maxillofacial Surgeon, Implantologist",
    filter: "surgery",
    qualifications: null, // TODO: confirm with clinic
    experienceYears: null,
    featured: false,
    photo: null,
  },
  {
    id: "haymenth",
    name: "Dr. Haymenth",
    initials: "H",
    role: "Specialist",
    specialty: "Oral & Maxillofacial Surgeon",
    filter: "surgery",
    qualifications: null, // TODO: confirm with clinic
    experienceYears: null,
    featured: false,
    photo: null,
  },
  {
    id: "mahesh",
    name: "Dr. Mahesh",
    initials: "M",
    role: "Specialist",
    specialty: "Oral & Maxillofacial Surgeon",
    filter: "surgery",
    qualifications: null, // TODO: confirm with clinic
    experienceYears: null,
    featured: false,
    photo: null,
  },
  {
    id: "vijay-kumar",
    name: "Dr. Vijay Kumar",
    initials: "VK",
    role: "Specialist",
    specialty: "Orthodontist",
    filter: "orthodontics",
    qualifications: null, // TODO: confirm with clinic
    experienceYears: null,
    featured: false,
    photo: null,
  },
  {
    id: "harish",
    name: "Dr. Harish",
    initials: "H",
    role: "Specialist",
    specialty: "Prosthodontist, Implantologist",
    filter: "prosthodontics",
    qualifications: null, // TODO: confirm with clinic
    experienceYears: null,
    featured: false,
    photo: null,
  },
  {
    id: "santhi-priya",
    name: "Dr. Santhi Priya",
    initials: "SP",
    role: "Specialist",
    specialty: "Pedodontist (children's dentist)",
    filter: "pediatric",
    qualifications: null, // TODO: confirm with clinic
    experienceYears: null,
    featured: false,
    photo: null,
  },
  {
    id: "hameed-fathima",
    name: "Dr. K. Hameed Fathima",
    initials: "HF",
    role: "Specialist",
    specialty: "Periodontist",
    filter: "periodontics",
    qualifications: null, // TODO: confirm with clinic
    experienceYears: null,
    featured: false,
    photo: null,
  },
] as const;

export const doctorsSection = {
  id: sectionIds.doctors,
  eyebrow: "Our team",
  heading: "Meet our dental specialists",
  intro:
    "8 specialist doctors under one roof, led by Dr. Mareeswari, with 18+ years of experience.",
  filterLabel: "Filter by specialty",
  filters: [
    { id: "all", label: "All" },
    { id: "surgery", label: "Surgery" },
    { id: "orthodontics", label: "Orthodontics" },
    { id: "prosthodontics", label: "Prosthodontics" },
    { id: "pediatric", label: "Pediatric" },
    { id: "periodontics", label: "Periodontics" },
  ] as { id: DoctorSpecialtyFilter | "all"; label: string }[],
  featuredBadge: "Clinical Head",
  experienceLabel: "years of experience",
  /** Screen-reader status after filtering: "Showing 3 doctors". */
  showing: { prefix: "Showing", one: "doctor", other: "doctors" },
} as const;

export const reviews: readonly Review[] = [
  {
    author: "Krishna Hariharan",
    source: "google",
    gist: "Clear explanations from Dr. Mareeswari, short waiting time",
    text: null, // TODO: confirm with clinic: paste verbatim Google review text
    rating: null,
    url: null,
  },
  {
    author: "Akhil Jacob John",
    source: "google",
    gist: "Professional, explained every step",
    text: null, // TODO: confirm with clinic: paste verbatim Google review text
    rating: null,
    url: null,
  },
  {
    author: "Sugashree",
    source: "google",
    gist: "Great staff, cleanliness, successful root canal",
    text: null, // TODO: confirm with clinic: paste verbatim Google review text
    rating: null,
    url: null,
  },
  // TODO: confirm with clinic: add 3–5 more recent reviews (verbatim).
] as const;

export const reviewsSection = {
  id: sectionIds.reviews,
  eyebrow: "Reviews",
  heading: "Loved by 400+ patients on Google",
  /** Under the heading. Honest: cards show what reviewers mentioned, not verbatim quotes. */
  intro: "A few of the things patients mention most in their Google reviews.",
  /** Rating scoreboard. Every number comes from `trust`. */
  scoreboard: {
    label: "Patient ratings",
    practo: "on Practo",
    recommend: "recommend us",
    stories: "patient stories",
    google: "Google reviews",
  },
  /** Card caption above `gist` while verbatim text is pending. */
  gistLabel: "What they mentioned",
  /** Shown on review cards while verbatim text is pending (`text === null`). */
  pendingTextNote: "Read this review on Google",
  googleBadge: "Google review",
  readAllCta: "Read all reviews on Google",
  practoCta: "See us on Practo",
  leaveReviewCta: "Leave us a review",
  prevLabel: "Previous review",
  nextLabel: "Next review",
  pauseLabel: "Pause auto-advance",
  playLabel: "Play auto-advance",
  carouselLabel: "Patient reviews",
  slideRoleDescription: "slide",
  /** Slide label: "1 of 3". */
  slideOf: "of",
  ratedLabel: "Rated",
  newTabNote: "(opens in a new tab)",
} as const;

export const ourClinic = {
  id: sectionIds.ourClinic,
  eyebrow: "Our clinic",
  heading: "Our clinic on Velachery Main Road, Pallikaranai",
  teaser:
    "A clean, calm clinic with in-house dental imaging and sedation options, opposite Reliance Trends.",
  chips: ["In-house dental imaging", "Sedation options", "Clean, calm environment"],
  cta: { label: "Visit us opp. Reliance Trends", href: `#${sectionIds.contact}` },
  illustration: "/illustrations/clinic-dental-chair.svg",
  illustrationAlt: "Illustration of a modern dental chair",
  /** Feature-flagged OFF (flags.gallery) until real clinic photos exist. */
  gallery: [] as { src: string; alt: string; width: number; height: number }[],
  galleryLabels: {
    open: "View larger",
    prev: "Previous photo",
    next: "Next photo",
    title: "Clinic photo",
  },
} as const;

export const faq: readonly FaqItem[] = [
  {
    id: "affordable",
    question: "Is A2Z Dental Care affordable?",
    answer:
      "Yes. A2Z Dental Care is a budget-friendly dental clinic in Pallikaranai. Consultation starts from ₹300, and every treatment plan is explained transparently before you begin.",
    todo: true, // fee per Practo: confirm current fee
  },
  {
    id: "timings",
    question: "What are your timings?",
    answer:
      "We are open 10:00 AM – 1:30 PM and 5:30 PM – 9:00 PM. Emergency care is available, with extended hours on request.",
  },
  {
    id: "sunday",
    question: "Are you open on Sundays?",
    // TODO: confirm with clinic: Sunday hours. Must match the Google Business Profile.
    answer:
      "Please call or WhatsApp us on +91 89395 96662 to confirm Sunday availability. For dental emergencies, extended hours are available on request.",
    todo: true,
  },
  {
    id: "emergency",
    question: "Do you handle dental emergencies?",
    answer:
      "Yes. We provide emergency dental care in Pallikaranai, with urgent relief from dental pain. The team stays late when needed, and extended hours are available on request.",
  },
  {
    id: "children",
    question: "Do you treat children?",
    answer:
      "Yes. Our pedodontist (children's dentist), Dr. Santhi Priya, provides gentle dental care from infancy through the teenage years. We are a kids dentist in Pallikaranai that families can rely on.",
  },
  {
    id: "sedation",
    question: "Do you offer sedation for anxious patients?",
    answer:
      "Yes. Sedation options are available for your comfort, and treatment always moves at your pace.",
  },
  {
    id: "implants-invisalign",
    question: "Do you do dental implants and Invisalign in Pallikaranai?",
    answer:
      "Yes. We offer dental implants in Pallikaranai as a permanent replacement for missing teeth, and Invisalign clear aligners that move teeth while you keep brushing and flossing normally.",
  },
  {
    id: "location",
    question: "Where are you located?",
    answer:
      "#199, Velachery Main Road, Oil Mill Stop, Opp. Reliance Trends, Pallikaranai, Chennai – 600100, Tamil Nadu, India. We welcome patients from Pallikaranai, Velachery, Medavakkam, Perumbakkam and across Chennai.",
  },
  {
    id: "booking",
    question: "How do I book an appointment?",
    answer:
      "Use the booking form on this page to send us your request on WhatsApp, call +91 89395 96662, or email a2zdentalcaree@gmail.com.",
  },
] as const;

export const faqSection = {
  id: sectionIds.faq,
  eyebrow: "FAQ",
  heading: "Questions about our dental clinic in Pallikaranai",
} as const;

export const booking = {
  id: sectionIds.booking,
  eyebrow: "Book an appointment",
  heading: "Book with an affordable dentist in Pallikaranai",
  intro:
    "Send your request on WhatsApp in seconds. We will confirm your appointment. Consultation from ₹300.",
  fields: {
    name: { label: "Full name", placeholder: "Your name" },
    phone: {
      label: "Phone / WhatsApp number",
      placeholder: "98765 43210",
      hint: "Outside India? Start with your country code, e.g. +971\u00a050\u00a0123\u00a04567",
      /** Shown under the field once a valid number is entered: "We'll contact you on +91 98765 43210". */
      confirm: "We'll contact you on",
    },
    email: { label: "Email (optional)", placeholder: "you@example.com" },
    treatment: {
      label: "Treatment",
      placeholder: "Choose a treatment",
      notSure: "Not sure / general check-up",
    },
    date: {
      label: "Preferred date",
      placeholder: "Choose a date",
      prevMonth: "Previous month",
      nextMonth: "Next month",
    },
    slot: { label: "Preferred time" },
    message: { label: "Message (optional)", placeholder: "Tell us about your concern" },
  },
  /** Time-slot options inside clinic hours only. */
  timeSlots: [
    { id: "morning", label: "Morning (10:00 AM – 1:30 PM)" },
    { id: "evening", label: "Evening (5:30 PM – 9:00 PM)" },
  ],
  errors: {
    nameRequired: "Please enter your name.",
    phoneInvalid:
      "Enter a 10-digit Indian number, or start with your country code, e.g. +971\u00a050\u00a0123\u00a04567.",
    emailInvalid: "Please enter a valid email address.",
    treatmentRequired: "Please choose a treatment.",
    dateRequired: "Please choose a date.",
    datePast: "Please choose today or a future date.",
    slotRequired: "Please choose a time.",
  },
  submit: "Send on WhatsApp",
  submitting: "Opening WhatsApp…",
  emailFallback: "Or send by email instead",
  success: {
    title: "Almost done!",
    body: "WhatsApp has opened with your request. Just press send, and our team will confirm your appointment.",
    again: "Book another appointment",
  },
  /** Status / helper copy for the booking form. */
  messages: {
    closedToday: "Closed for today",
    remoteSuccess: "Your request has been sent to our team. We will contact you to confirm.",
    remoteFallback: "We could not send your request online, so WhatsApp has opened instead.",
    openWhatsApp: "Open WhatsApp again",
    required: "required",
    summaryHeading: "Please fix the highlighted fields.",
  },
  privacyNote: "Your details are sent only to A2Z Dental Care via WhatsApp or email.",
  whatsappGreeting: "Hello A2Z Dental Care, I would like to book an appointment.",
} as const;

export const contact = {
  id: sectionIds.contact,
  eyebrow: "Visit us",
  heading: "Your dentist near Velachery, Medavakkam and Pallikaranai",
  openNow: "Open now",
  closedNow: "Closed now",
  opensAt: "Opens at",
  hoursHeading: "Clinic hours",
  actions: {
    call: "Call",
    whatsapp: "WhatsApp",
    email: "Email",
    copyAddress: "Copy address",
    copied: "Address copied",
    directions: "Get directions",
  },
  map: {
    loadLabel: "Load interactive Google Map",
    note: "Loading the map connects to Google.",
    title: "Map showing A2Z Dental Care on Velachery Main Road, Pallikaranai",
  },
} as const;

export const footer = {
  blurb:
    "A2Z Dental Care is a budget-friendly specialist dental clinic in Pallikaranai, Chennai, offering dental implants, Invisalign, root canal treatment, kids dentistry and emergency care for patients looking for the best dentist in Chennai's southern suburbs.",
  servicesHeading: "Treatments",
  hoursHeading: "Hours",
  contactHeading: "Contact",
  socialHeading: "Follow us",
  /** Render as `© ${new Date().getFullYear()} ${copyrightName}`. */
  copyrightName: "A2Z Dental Care",
  wordmark: "A2Z DENTAL CARE",
} as const;

export const floatingActions = {
  whatsapp: { label: "WhatsApp us", href: whatsappUrl },
  call: { label: "Call now", href: "tel:+918939596662" },
  book: { label: "Book", href: `#${sectionIds.booking}` },
  groupLabel: "Quick contact",
} as const;

/** Shared UI strings used across sections. */
export const ui = {
  /** Screen-reader suffix for links with target="_blank". */
  newTabNote: "(opens in a new tab)",
} as const;

/* ────────────────────────────────────────────────────────────────────────────
 * SEO (consumed by src/lib/seo.ts, owned by seo-qa)
 * ──────────────────────────────────────────────────────────────────────────── */

export const seo = {
  /** Search title: brand + the main search phrase, ≤ 60 chars so Google doesn't cut it off. */
  title: "A2Z Dental Care | Best Dental Clinic in Pallikaranai",
  /**
   * Search snippet, ≤ 155 chars. Carries "budget-friendly" so the title needn't. The ₹300 fee is
   * left out until `clinic.consultationFee` is confirmed (it's from Practo, still a TODO).
   */
  description:
    "Budget-friendly dental clinic in Pallikaranai, Chennai, with 400+ Google reviews. Implants, Invisalign, root canals and kids' dentistry. Book on WhatsApp.",
  keywords: [
    "best dental clinic in Pallikaranai",
    "budget friendly dental clinic in Pallikaranai",
    "affordable dentist in Pallikaranai",
    "dentist near me Pallikaranai",
    "dentist near me Velachery",
    "dentist near me Medavakkam",
    "dental implants Pallikaranai",
    "Invisalign Pallikaranai",
    "root canal treatment Pallikaranai",
    "kids dentist Pallikaranai",
    "teeth whitening Pallikaranai",
    "emergency dentist Pallikaranai",
    "best dentist in Chennai",
  ],
  locale: "en_IN",
  htmlLang: "en-IN",
  themeColor: "#2E7DBE",
  twitterHandle: "@A2ZDentalCaree",
  ogImageAlt:
    "A2Z Dental Care: Best & Affordable Dental Clinic in Pallikaranai, 400+ Google reviews",
  ogHeadline: "Best & Affordable Dental Clinic in Pallikaranai",
  ogSubline: "400+ Google reviews",
  geo: {
    region: "IN-TN",
    placename: "Pallikaranai, Chennai",
    /** TODO: confirm with clinic: lat,long from the Google Maps pin (geo.position / ICBM). */
    position: null as string | null,
  },
  medicalSpecialty: ["Dentistry"],
} as const;

/* ────────────────────────────────────────────────────────────────────────────
 * Clinic TODOs: mirrored in README + docs/QA-REPORT.md
 * ──────────────────────────────────────────────────────────────────────────── */

export const clinicTodos = [
  "Sunday hours (must match Google Business Profile exactly)",
  "Exact current Google rating",
  "Google Maps / reviews URL and 'write a review' URL",
  "Verbatim Google review text for Krishna Hariharan, Akhil Jacob John, Sugashree + 3–5 more recent reviews",
  "Qualifications and real photos for all doctors (only Dr. Mareeswari's BDS is confirmed)",
  "Confirm Dr. Mareeswari 'previously practised in the UK' before using it",
  "Map coordinates (lat/long) from the Google Maps pin",
  "UPI / GPay acceptance",
  "Current consultation fee (₹300 per Practo)",
  "Real clinic photos (to enable the gallery) and consented before/after photos",
] as const;
