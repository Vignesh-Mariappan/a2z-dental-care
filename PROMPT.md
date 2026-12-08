# ROLE
You are a senior creative frontend engineer and motion designer who has shipped Awwwards-level sites. Build a production-ready, frontend-only landing page for a real dental clinic: **A2Z Dental Care, Pallikaranai, Chennai, Tamil Nadu**. It must feel futuristic and premium, with smooth animation throughout, and still load fast on a budget Android phone over 4G. Most visitors are local patients on mobile, often anxious or in pain. Every design decision must serve trust and booking first, spectacle second.

# NON-NEGOTIABLE RULES
1. Use ONLY the facts in the CONTENT section. Do NOT invent stats, years, ratings, awards, degrees, prices, reviews, doctor photos or patient results. Missing facts get a `{/* TODO: confirm with clinic */}` placeholder and are listed in the README.
2. All copy and data live in one typed file: `src/content/site.ts`. Ratings and review counts go in a `trust` object so they can be updated in one place.
3. Do NOT reuse any image from the old website. Never present AI-generated or stock imagery as the clinic, its doctors or patient results.
4. Every animation respects `prefers-reduced-motion` (fall back to simple fades or none).
5. Performance budget (mobile Lighthouse, throttled): Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, SEO = 100. LCP < 2.5s, CLS < 0.05, INP < 200ms. Initial JS ≤ 180 KB gzipped; 3D and heavy motion code lazy-loaded.
6. Fully static output. No backend.

# TECH STACK
- Next.js (latest stable, App Router) with `output: 'export'` for a fully static, crawlable site
- React 19 + TypeScript (strict)
- Tailwind CSS v4 (CSS-first `@theme` config, design tokens as CSS variables)
- Motion (motion.dev, formerly Framer Motion) for component and layout animation
- GSAP + ScrollTrigger + SplitText for scroll-driven storytelling and text reveals
- Lenis for smooth scrolling, synced to GSAP's ticker
- React Three Fiber + drei for ONE hero 3D element only, loaded with `next/dynamic` (ssr: false) after LCP
- shadcn/ui (Radix) for accessible primitives (dialog, accordion, sheet)
- lucide-react icons, `next/font` (self-hosted)
- sharp (dev dependency) for a build-time image pipeline. Static export disables `next/image` optimization, so all responsive image variants are pre-generated (see IMAGE PIPELINE)
- react-hook-form + zod for the booking form
- ESLint + Prettier

# CONTENT (source of truth: do not change facts)

**Brand:** A2Z Dental Care
**Tagline:** "Better smile through better dentistry."
**Positioning line (hero/subheads):** "The best affordable dental clinic in Pallikaranai: expert specialists, gentle care, budget-friendly prices."

**Address (keep character-for-character IDENTICAL everywhere: page, footer, schema):**
#199, Velachery Main Road, Oil Mill Stop, Opp. Reliance Trends, Pallikaranai, Chennai – 600100, Tamil Nadu, India

**Phone / WhatsApp:** +91 89395 96662 (tel:+918939596662, https://wa.me/918939596662)
**Email:** a2zdentalcaree@gmail.com
**Hours:** 10:00 AM – 1:30 PM and 5:30 PM – 9:00 PM. {/* TODO: confirm whether open on Sunday. Must match the Google Business Profile exactly */}
Emergency care, with extended hours on request.
**Consultation fee:** ₹300 (per Practo) {/* TODO: confirm current fee */}
**Payment:** Cash, credit and debit cards {/* TODO: confirm UPI/GPay */}
**Facilities:** In-house dental imaging (X-ray); comfortable waiting area; sedation options.

**Trust / social proof (`trust` object):**
- Google: 400+ reviews, rating {/* TODO: exact current rating */}, link {/* TODO: Google Maps / review URL */}
- Practo: 5.0 rating, 99% recommend, 185 patient stories. https://www.practo.com/chennai/clinic/a2z-dental-care-pallikaranai
- Dr. Mareeswari: 18+ years of experience
- 8 specialist doctors under one roof
- What patients say most often (use as small "Patients love" chips, NOT as fake quotes): friendly, patient explanations · little or no pain · good value for money · on-time appointments with minimal waiting · follow-up calls after treatment · excellent hygiene

**Socials:**
- Facebook: https://www.facebook.com/a2zdentalcarepallikaranai
- X/Twitter: https://www.twitter.com/A2ZDentalCaree (@A2ZDentalCaree)
- Instagram: https://www.instagram.com/a2zdentalcare/
- Practo: https://www.practo.com/chennai/clinic/a2z-dental-care-pallikaranai
- Google: {/* TODO */}

**About:** The clinic wants to set a new standard of patient care and make every treatment a positive experience from start to finish. Options are explained in plain language, treatment moves at the patient's pace, and a friendly team answers questions at every stage. Quality specialist dentistry at budget-friendly prices.

**Why choose us (6 points):**
1. Experienced, highly professional, recognized specialists
2. High-tech, minimally invasive techniques with in-house dental imaging
3. Dedicated team and friendly environment
4. Sedation options for your comfort
5. Budget-friendly: consultation from ₹300, with transparent treatment plans
6. On-time appointments and follow-up after treatment

**Services (9):**
1. Invisalign: clear aligners that move teeth while you keep brushing and flossing normally
2. Dental Implants: permanent replacement for missing teeth or teeth too decayed to restore
3. Root Canal Treatment: saves severely decayed or infected teeth
4. Emergency Care: urgent relief from dental pain, with the team staying late when needed
5. Comprehensive Care: routine cleanings that remove plaque and bacteria to prevent gum disease
6. Teeth Whitening: non-invasive whitening in about an hour
7. Tooth Extraction: including impacted wisdom teeth, sometimes to protect neighbouring teeth
8. Periodontics: advanced gum treatment with a personalised gum-care plan
9. Kids Dentistry: gentle dental care from infancy through the teenage years

**Doctors:**
- Dr. Mareeswari: BDS, Clinical Head, Cosmetic & Aesthetic Dentist, 18+ years experience {/* TODO: confirm before using "previously practised in the UK" */} (large featured card)
- Dr. Jefin Jacob: Oral & Maxillofacial Surgeon
- Dr. Haymenth: Oral & Maxillofacial Surgeon
- Dr. Mahesh: Oral & Maxillofacial Surgeon
- Dr. Vijay Kumar: Orthodontist
- Dr. Harish: Prosthodontist
- Dr. Santhi Priya: Pedodontist (children's dentist)
- Dr. K. Hameed Fathima: Periodontist
{/* TODO: qualifications + real photos for all. Until then use gradient-ring monogram avatars, NOT stock or AI faces */}

**Testimonials (real Google reviewers; exact text to be pasted):**
- Krishna Hariharan: clear explanations from Dr. Mareeswari, short waiting time
- Akhil Jacob John: professional, explained every step
- Sugashree: great staff, cleanliness, successful root canal
{/* TODO: paste verbatim review text from Google; add 3–5 more recent reviews */}

# BRAND ASSETS
- **Logo:** use the provided `public/brand/a2z-logo.svg` (blue gradient crown #5DB6E8→#2E7DBE with a white cleft swoosh, charcoal #3A3A3A "A2Z" with a red #C9302C "2", bold wide-tracked "DENTAL CARE" wordmark, green gradient roots #5CC27A→#3C9C58, crown and root bases ending in tapered blade tips). Convert its `<text>` to outlined paths (Montserrat) so it renders identically everywhere. From it, derive:
  - `logo-mark.svg`: tooth only (crown + roots, no text) for favicon, loader and app icon
  - `logo-horizontal.svg`: mark left, wordmark right, for the navbar
  - a monochrome white version for dark sections
  - favicon.ico, icon.svg, apple-touch-icon (180), PWA icons (192/512 maskable)
- **Logo animation:** in the preloader and hero, the crown slides down and the roots slide up toward the wordmark band, then the red "2" pops in with a spring. Respect reduced motion.
- Raw photos are supplied separately as PNGs in `/raw` and processed into `public/images/` (see IMAGE PIPELINE). Until they arrive, use tasteful SVG/gradient placeholders with the correct aspect ratios. Never hotlink stock photos.

# DESIGN DIRECTION: "Clinical Futurism"
- Feel: precise, calm, high-tech, trustworthy. Apple product page meets premium medtech. Futuristic but warm; never cold or scary.
- Palette (Tailwind v4 tokens, light-first with dark contrast sections), harmonised with the logo:
  - Base: porcelain `#F7FAFC`, deep ink `#0B1220`, charcoal `#3A3A3A`
  - Primary: logo blue `#2E7DBE` → aqua `#5DB6E8` → electric teal `#00C2CB` gradient
  - Secondary: logo green `#3C9C58` / `#5CC27A` (success states, health accents)
  - Accent: logo red `#C9302C`, used sparingly (the "2", key badges, live "Open now" dot)
  - Iridescent enamel-pearl highlights for glass and 3D
  - All text meets WCAG AA contrast
- Typography: Montserrat (matches the logo) or Satoshi/Geist for display headings + Inter/Geist Sans body; fluid `clamp()` sizes.
- Surfaces: glassmorphism cards (backdrop-blur, 1px hairline borders, inner glow), subtle noise texture, generous whitespace, bento grids, rounded-3xl corners.

# IMAGERY (local, original, honest)
The clinic is in Pallikaranai, Chennai, Tamil Nadu. All visuals must feel local and contemporary: no Western stock look, no generic foreign models or settings.

**Build in code (your job):**
- A custom SVG illustration set in one consistent style (flat + soft gradient, brand palette, rounded geometric shapes): one per service (9), plus hero accents. Where people appear, draw South Indian people with warm brown skin tones and everyday Chennai clothing (salwar/kurti, cotton shirts, school uniforms for kids, a veshti for an elderly man). No caricature or "exotic" clichés.
- Kids Dentistry illustration: an original friendly cartoon tooth character with a child.
- Abstract decorative SVGs: enamel-pearl blobs, floating tooth outlines echoing the logo silhouette, dotted grids, soft glow orbs.
- The R3F 3D tooth in the brand blue/green, with a silhouette echoing the logo.
- OG image via `opengraph-image.tsx`: logo + "Best & Affordable Dental Clinic in Pallikaranai" + "400+ Google reviews".
- Doctor avatars: gradient-ring monograms (initials) until real photos exist.

**Photos (supplied by the client as raw PNGs; wire them up, do not create them):**
- Raw sources in `/raw` (git-ignored): `hero-smile.png`, `family-kids.png`, `senior-smile.png`, `young-professional.png`, `about-care.png` (AI-generated, ~2048px, ~7 MB each; never ship these).
- Use these photos as lifestyle imagery only, never labelled as patients, doctors or results.
- Alt text describes the image and includes location context where natural (e.g. "Smiling woman in Chennai after dental care at A2Z Dental Care, Pallikaranai").

# IMAGE PIPELINE (performance-critical)
`output: 'export'` disables `next/image` optimization, so the original files would ship unoptimized. Instead:

1. **Script `scripts/optimize-images.mjs` (sharp)**, run via `npm run images` and automatically before `npm run build` (`prebuild`). For each job it crops to the target aspect ratio (`fit: 'cover'`, `position: sharp.strategy.attention`), converts to sRGB, strips metadata, and writes AVIF (quality 50, effort 6) + WebP (quality 75) at each width to `public/images/{name}-{width}.{avif|webp}`. It never upscales (skips widths larger than the source) and writes a manifest `src/content/images.generated.ts` with, per image: available widths, intrinsic width/height, aspect ratio, and a 16px base64 WebP blur placeholder.

2. **Job table:**

| Name | Source | Aspect | Widths |
|---|---|---|---|
| hero-smile | raw/hero-smile.png | 16:9 | 960, 1280, 1920, 2560 |
| hero-smile-mobile | raw/hero-smile.png | 4:5 | 480, 720, 960 |
| family-kids | raw/family-kids.png | 4:3 | 480, 768, 1080, 1440 |
| senior-smile | raw/senior-smile.png | 4:5 | 480, 768, 1080, 1440 |
| young-professional | raw/young-professional.png | 4:5 | 480, 768, 1080, 1440 |
| about-care | raw/about-care.png | 3:2 | 480, 768, 1080, 1440 |

   Allow a per-job manual crop override (`extract: { left, top, width, height }`) so the desktop hero keeps the empty space for the headline.

3. **`<ResponsiveImage>` component** (`src/components/media/ResponsiveImage.tsx`): renders `<picture>` with AVIF then WebP `<source>` elements, a WebP `<img>` fallback, explicit `width`/`height` (zero CLS), the blur placeholder as a background that fades out on load, `decoding="async"`, and `loading="lazy"` by default. Required `sizes` prop. Typical values: full-bleed `100vw`; half-width sections `(min-width: 1024px) 50vw, 100vw`; cards `(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw`.

4. **Hero art direction (`<HeroImage>`):** below 768px serve the 4:5 `hero-smile-mobile` crop; at 768px and above the 16:9 `hero-smile`. Not lazy; `fetchpriority="high"` only if the image is the LCP element (by design the H1 should be LCP). Preload is unnecessary unless Lighthouse shows the image as LCP.

5. **Budgets (fail the script with a warning table if exceeded):** mobile hero ≤ 70 KB, any other image ≤ 40 KB at 768w, nothing over 200 KB. Total image weight on first mobile load ≤ 250 KB.

6. Logos, icons and illustrations stay SVG (optimized with SVGO); never rasterize them.

# PAGE STRUCTURE & MOTION
One component per section in `src/components/sections/`.

1. **Preloader (≤ 1.2s, once per session via sessionStorage):** the logo-assembly animation (crown down, roots up, "2" pops). Never delays LCP beyond that.
2. **Sticky nav:** horizontal logo; transparent → frosted glass on scroll; hides on scroll-down, reveals on scroll-up; Motion `layoutId` active-section pill; full-screen mobile sheet with staggered links; persistent "Book Appointment" CTA.
3. **Hero:**
   - H1 (SEO-critical, GSAP SplitText mask reveal): "Best Dental Clinic in Pallikaranai", with a visual sub-line "Better smile through better dentistry."
   - Supporting copy: "Expert specialists, gentle care and budget-friendly prices. Consultation from ₹300."
   - CTAs: "Book Appointment" (primary), "WhatsApp Us" (secondary); magnetic on desktop.
   - Rating badges directly under the CTAs: "★ 400+ Google reviews" and "5.0 on Practo · 99% recommend", each linking out. These are the most persuasive element above the fold, so give them design priority.
   - Visual: the R3F glossy iridescent 3D tooth reacting to cursor (spring physics) and scroll, layered with the `<HeroImage>` (art-directed `hero-smile`) or an SVG composition. AVIF poster fallback on mobile, low-power devices (`hardwareConcurrency <= 4`, `saveData`) or reduced motion. LCP must be the H1 text, not the canvas.
   - Aurora / gradient-mesh background in brand blues and teal.
4. **Stats band:** animated count-up counters (once in view): 400+ Google reviews · 18+ years experience · 8 specialists · ₹300 consultation. Only these real numbers.
5. **Trust marquee:** seamless infinite marquee of service names (pauses on hover), plus a second row of "Patients love" chips moving the opposite direction.
6. **About:** split layout, scroll text reveal, `about-care` image (via `<ResponsiveImage>`) with parallax.
7. **Why choose us:** 6 bento cards with animated SVG icons, 3D tilt on hover, cursor-following spotlight glow. The "Budget-friendly" card is visually highlighted.
8. **Services (centrepiece):** GSAP ScrollTrigger pinned horizontal scroll on desktop (9 cards with their SVG illustrations), snap carousel on mobile. Each card opens a shadcn Dialog with the full description and a "Book this treatment" CTA that pre-fills the booking form. Use `family-kids`, `senior-smile` and `young-professional` as accents for Kids Dentistry, Implants and Invisalign.
9. **Smile transformations:** before/after drag-slider component, built but feature-flagged OFF until real, consented patient photos exist.
10. **Doctors:** featured Dr. Mareeswari card + grid of 7 with specialty filter chips (Surgery, Orthodontics, Prosthodontics, Pediatric, Periodontics). Monogram avatars, staggered entrance.
11. **Reviews:** header "Loved by 400+ patients on Google". Draggable, auto-advancing carousel of real reviews with a Google badge; buttons "Read all reviews on Google" and "See us on Practo"; a "Leave us a review" link.
12. **Our clinic / Gallery (feature-flagged until real clinic photos exist):** when on, a bento grid with clip-path reveal and accessible lightbox. While off, show an "Our clinic" teaser: a custom SVG illustration of a modern dental chair, chips "In-house dental imaging · Sedation options · Clean, calm environment", and a "Visit us opp. Reliance Trends" CTA.
13. **FAQ (accordion + FAQPage schema), built only from facts above:**
    - Is A2Z Dental Care affordable? (consultation from ₹300, transparent plans)
    - What are your timings? / Are you open on Sundays? (TODO-safe)
    - Do you handle dental emergencies?
    - Do you treat children?
    - Do you offer sedation for anxious patients?
    - Do you do dental implants and Invisalign in Pallikaranai?
    - Where are you located? (Velachery Main Road, opp. Reliance Trends, Pallikaranai)
    - How do I book an appointment?
14. **Booking:** name, phone (Indian format validation), email (optional), treatment (select of the 9 services), preferred date + time slot (clinic hours only), message. Submit composes a prefilled WhatsApp message to +91 89395 96662 and opens `wa.me`; `mailto:` fallback; pluggable `onSubmit` adapter so Formspree/Web3Forms can be enabled via an env var. Animated success state (checkmark + small confetti, reduced-motion safe).
15. **Contact & hours:** live "Open now / Closed" badge computed in IST (Asia/Kolkata); click-to-call, WhatsApp, email, copy-address buttons; "Get directions" Google Maps link; Google Maps embed behind a click-to-load facade (static preview) to protect performance.
16. **Footer:** white logo, tagline, NAP exactly as above, hours, services, socials incl. Practo + Google, "© {current year} A2Z Dental Care", large outlined parallax wordmark.

**Global:**
- Floating WhatsApp + Call actions (mobile bottom bar, desktop floating pill), appearing after the hero.
- Scroll progress bar at the top.
- Custom cursor (dot + lagging ring) on fine pointers only; disabled on touch.
- View Transitions API where supported.
- Transform/opacity-only animations, sparing `will-change`, GSAP contexts and Lenis cleaned up on unmount.

# SEO
**Primary keyword targets** (must appear naturally in visible H1/H2/body/FAQ copy, not only in meta):
- best dental clinic in Pallikaranai
- budget friendly dental clinic in Pallikaranai
- affordable dentist in Pallikaranai
- dentist near me Pallikaranai / Velachery / Medavakkam
- dental implants Pallikaranai, Invisalign Pallikaranai, root canal treatment Pallikaranai, kids dentist Pallikaranai, teeth whitening Pallikaranai, emergency dentist Pallikaranai
- best dentist in Chennai

1. **Metadata API (`app/layout.tsx`):**
   - `metadataBase`: https://www.a2zdentalcare.net
   - title: "A2Z Dental Care | Best & Affordable Dental Clinic in Pallikaranai"; template "%s | A2Z Dental Care"
   - description (≤ 155 chars): "Best budget-friendly dental clinic in Pallikaranai, Chennai. 400+ Google reviews. Implants, Invisalign, RCT, kids care. Consultation ₹300. Book on WhatsApp."
   - keywords: the full keyword list above (low value, harmless; real ranking comes from visible copy + the Google Business Profile)
   - canonical; robots index/follow; `max-image-preview: large`
   - Open Graph (website, en_IN, site_name, generated 1200×630 image)
   - Twitter `summary_large_image`, site/creator `@A2ZDentalCaree`
   - favicon.ico, icon.svg, apple-touch-icon, `manifest.webmanifest`, theme-color `#2E7DBE`
   - `<html lang="en-IN">`
   - geo meta: `geo.region` IN-TN, `geo.placename` Pallikaranai, Chennai, `geo.position`/ICBM {/* TODO: lat,long from the Google Maps pin */}
2. **JSON-LD (validated against schema.org):**
   - `Dentist`: name, url, logo, image, telephone, email, `priceRange` "₹", `currenciesAccepted` INR, `paymentAccepted` "Cash, Credit Card, Debit Card", `PostalAddress` (streetAddress "#199, Velachery Main Road, Opp. Reliance Trends", addressLocality Pallikaranai, addressRegion Tamil Nadu, postalCode 600100, addressCountry IN), `geo`, `openingHoursSpecification` (both daily slots; days per TODO), `hasMap`, `sameAs` (Facebook, X, Instagram, Practo, Google), `areaServed` (Pallikaranai, Velachery, Medavakkam, Perumbakkam, Narayanapuram, Chennai), `medicalSpecialty`, `availableService` with each treatment as `MedicalProcedure`, `slogan`
   - `Person` per doctor (`jobTitle`, `worksFor`; `hasCredential` BDS only for Dr. Mareeswari)
   - `WebSite`, `BreadcrumbList`, `FAQPage`
   - Do NOT emit `AggregateRating`/`Review` for the clinic's own reviews. Google ignores self-serving review markup for local businesses and may treat it as spam. Show ratings as visible text and links only.
3. `app/sitemap.ts` and `app/robots.ts` (static-export compatible).
4. **Semantic HTML:** exactly one H1; H2s that use the keywords naturally (e.g. "Affordable dental treatments in Pallikaranai", "Meet our dental specialists", "Why patients choose us as the best dental clinic in Pallikaranai"); `<main>`, `<nav>`, `<section aria-labelledby>`, `<address>` for NAP; descriptive alt text with location context.
5. All content is present in the static HTML before JS runs; animations start from visible DOM states.
6. NAP (name, address, phone) is character-for-character identical across the page, footer and schema.

# ACCESSIBILITY
Full keyboard support, visible focus rings, skip-to-content link, ARIA on carousels and dialogs, 44px minimum touch targets, `aria-live` form errors, pause controls on the marquee and carousels, no meaning conveyed by color alone.

# PROJECT STRUCTURE
```
raw/ (git-ignored source PNGs)
scripts/optimize-images.mjs
public/
  brand/ (a2z-logo.svg provided; derived logo-mark.svg, logo-horizontal.svg, logo-white.svg, icons)
  images/ (generated AVIF/WebP variants; do not edit by hand)
  illustrations/ (generated SVG set)
src/
  app/ (layout.tsx, page.tsx, sitemap.ts, robots.ts, manifest.ts, opengraph-image.tsx)
  components/sections/*
  components/ui/*
  components/motion/* (SmoothScroll, Reveal, Magnetic, SplitHeading, Counter, Cursor, LogoAssemble)
  components/three/HeroTooth.tsx (lazy)
  components/media/ (ResponsiveImage, HeroImage)
  content/site.ts
  content/images.generated.ts (written by the image script)
  lib/ (seo.ts JSON-LD builders, hours.ts open-now logic, whatsapp.ts, flags.ts)
  styles/globals.css (Tailwind v4 @theme tokens)
```

# DELIVERABLES & ACCEPTANCE CRITERIA
- Complete, runnable code; `npm run build` outputs a static `out/` deployable to Vercel/Netlify/any static host.
- README: setup, editing content and trust numbers, swapping images (drop PNG in `/raw`, run `npm run images`), toggling feature flags (gallery, before/after), enabling a form provider, and the full TODO list of missing clinic facts.
- Meets the Lighthouse budget on mobile and the image budgets above (no image request on a 360px viewport larger than 70 KB); passes Google Rich Results Test (Dentist, FAQ); zero console errors; no layout shift from fonts or images.
- Works on Chrome, iOS Safari, Firefox and Samsung Internet at 360 / 768 / 1280 / 1920px.
- Build section by section: scaffold + tokens + content file + logo assets → Hero + stats → remaining sections in order → SEO → performance pass. After each step, state what's done and what's next.

---

# APPENDIX: Photo-generation prompts (for Gemini / ChatGPT / Midjourney, NOT for the coding agent)

Add this style line to every prompt:
> Style: editorial lifestyle photography, natural soft daylight, shallow depth of field, clean airy composition, subtle cool aqua-teal colour grade with warm skin tones, 85mm lens, photorealistic, no text, no logos, natural healthy teeth with realistic proportions.

1. **hero-smile (16:9, empty space on the left for the headline):** A Tamil woman in her early 30s from Chennai, wearing a light cotton kurti and small gold stud earrings, hair in a neat braid with a few jasmine flowers, laughing naturally with a confident bright smile, standing by a sunlit window in a modern Chennai apartment, soft background.
2. **family-kids (4:3):** A young South Indian mother and her 7-year-old son in a school uniform, sitting on a sofa in a bright modern Chennai home, the boy grinning showing healthy baby teeth, the mother smiling at him, warm and relaxed.
3. **senior-smile (4:5):** A Tamil grandfather in his late 60s in a white cotton shirt and veshti, silver hair, sitting on a home veranda with potted plants, smiling broadly with a full natural-looking set of teeth, dignified and happy.
4. **young-professional (4:5):** A South Indian man in his late 20s in a smart casual shirt, in an OMR-style IT office corridor with glass and greenery, smiling confidently, holding a clear aligner case.
5. **about-care (3:2):** Close-up of the hands of a South Indian dental assistant in teal scrubs and gloves arranging sterilised dental instruments on a tray, clean white and aqua tones, no faces, calm and hygienic.

Check every smile at 100% zoom for extra, merged or distorted teeth before use. Save the PNGs with the names above in `/raw` and run `npm run images`. The script does all cropping, resizing and conversion. Ask the image tool for the target aspect ratio directly so less of the image is cropped away.

