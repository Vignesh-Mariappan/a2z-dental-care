# QA report: A2Z Dental Care website

Owner: seo-qa. Checked against PROMPT.md (NON-NEGOTIABLE RULES, SEO, ACCESSIBILITY, DELIVERABLES & ACCEPTANCE CRITERIA).

**Status: Run 2 (final, post-integration, 2026-12-08).** Audited commit `01de9d7` (on top of `cbb4256 phase 1`). D9 and D10 were re-verified on `6ce67f4`. Audit servers now use port 4180, because 4173 is lead's preview server.

Sections 1–5 preserve the earlier audit measurements. The navigation/image follow-up below
records verification of the updated working tree, served from the rebuilt `out/` on port 4173.

## How this run was produced

- **Build:** a fresh copy of the committed HEAD (`git archive HEAD`, with `node_modules` cloned via `cp -c -R`) built with `npm run build`, in a scratch folder. It produced six static routes: `/`, `/_not-found`, `/manifest.webmanifest`, `/og-image.png`, `/robots.txt` and `/sitemap.xml`.
- **Static audit:** a script parses `out/index.html` and checks headings, landmarks, ARIA, NAP strings, meta tags, JSON-LD, gzipped JS and the image candidates chosen at 360px.
- **Initial JS measure:** the gzip -9 sum of the **non-`nomodule`** `<script src>` files referenced by `out/index.html`, as agreed with lead. This matches the Phase 0 baseline of 146 KB. The `nomodule` polyfill is listed separately.
- **Lighthouse:** version 13.7.0, headless Chrome, against `npx serve out`. Three configurations:
  - mobile preset (412×823, DPR 1.75, simulated throttling)
  - mobile at 360×780, DPR 3
  - desktop preset at 1280×800
- **Browser pass:** puppeteer-core with system Chrome:
  - 360px (touch) and 1280px, each with and without `prefers-reduced-motion: reduce`
  - a scroll through the whole page
  - checks for visibly hidden content, the 3D canvas, Lenis, horizontal overflow and console output
  - keyboard checks: skip link, dialogs, mobile sheet, FAQ, touch target sizes
  - screenshots at 360 and 1280
- Headless Chrome **works** in this sandbox. The Mach-port failure noted in LEAD-HANDOFF.md did not happen.

## 1. Scores and budgets

| Metric | Budget (PROMPT.md) | Run 2 (final) | Result |
|---|---|---|---|
| Lighthouse Performance (mobile 412) | ≥ 90 | 99 | PASS |
| Lighthouse Accessibility | ≥ 95 | 100 | PASS |
| Lighthouse Best Practices | ≥ 95 | 100 | PASS |
| Lighthouse SEO | = 100 | 100 | PASS |
| Mobile 360 / DPR 3 (Perf / A11y / BP / SEO) | same | 100 / 100 / 100 / 100 | PASS |
| Desktop 1280 (Perf / A11y / BP / SEO) | n/a | 100 / 100 / 100 / 100 | PASS |
| LCP, mobile 412 | < 2.5 s | 2.0 s. LCP element was the previous mobile hero `<img>` with `fetchpriority="high"`. Lighthouse's discovery checklist passes all 3 items | PASS |
| LCP, mobile 360 / DPR 3 | < 2.5 s | 0.9 s. LCP element is the **H1** | PASS |
| LCP, desktop 1280 | n/a | 0.3 s | PASS |
| CLS | < 0.05 | 0 (all three configurations) | PASS |
| TBT, the lab proxy for INP | INP < 200 ms | 0 ms on mobile; 20 ms on desktop, with the 3D tooth loaded | PASS (real INP needs field data) |
| Initial JS, gzipped (non-`nomodule` scripts in `out/index.html`) | ≤ 180 KB | **174.9 KB** (9 scripts). Lead measured 175.4 KB with a different gzip level | PASS (5 KB headroom) |
| `nomodule` polyfill (not downloaded by modern browsers) | n/a | 38.5 KB gz | n/a |
| 3D (three / R3F) in the initial HTML | Lazy, after LCP | Not referenced or preloaded by `out/index.html`. The lazy chunk is 237.6 KB gz. On desktop it starts loading about 1.05 s after navigation, after LCP. On mobile and under reduced motion it never loads (no `<canvas>`) | PASS |
| Largest image request at 360px | ≤ 70 KB | 47.5 KB (previous mobile hero) | PASS |
| Image transfer on first mobile load | ≤ 250 KB | 63.8 KB at 412; 72.7 KB at 360 / DPR 3 | PASS |
| Fonts on first load | n/a | 2 latin woff2 files (Inter 47.6 KB, Montserrat 35.0 KB). **No latin-ext file is requested** at 412 or at 360 (D6 verified) | PASS |
| Console errors | 0 | 0 errors in every Lighthouse run and every puppeteer pass, including dialog, sheet and FAQ interactions. One known **warning** on desktop only: `THREE.Clock: This module has been deprecated. Please use THREE.Timer instead.` It comes from R3F internals and is recorded as a warning, not an error | PASS |

The default desktop preset in Lighthouse 13 also reports an experimental "agentic-browsing" category (score 50). It is outside PROMPT.md's budget and is included here for information only.

## 2. Acceptance checklist

PASS = verified in this run · FAIL = open defect · N/V = not verifiable in this environment (reason given).

### Deliverables & acceptance criteria

| Criterion | Status | Evidence / notes |
|---|---|---|
| `npm run build` outputs a static `out/` deployable anywhere | PASS | All routes ○ Static. `og-image.png` is a real PNG, served as `image/png` |
| `npm run typecheck`, `npm run lint`, `npm test` | PASS | Typecheck and lint pass. 33/33 tests pass (lead's verification on HEAD; seo-qa's own tests are included) |
| Lighthouse budget on mobile | PASS | 99 / 100 / 100 / 100 at 412; 100 / 100 / 100 / 100 at 360 |
| Image budgets (no request > 70 KB at 360px; first load ≤ 250 KB) | PASS | Max 47.5 KB; first load 63.8–72.7 KB |
| Passes Google Rich Results Test (Dentist, FAQ) | N/V | Needs Google's online tool and a public URL. JSON-LD parses and has all the required Dentist and FAQPage properties. Since 2023, Google shows FAQ rich results only for well-known government and health sites, so the markup may be valid but not displayed |
| Zero console errors | PASS | See §1. One known three.js deprecation warning |
| No layout shift from fonts or images | PASS | CLS 0. next/font fallbacks are metric-matched. Every `<img>` has width and height |
| Works on Chrome, iOS Safari, Firefox and Samsung Internet at 360/768/1280/1920 | Partial | Chrome checked at 360 and 1280 (screenshots look correct; no page-level horizontal scroll). iOS Safari, Firefox, Samsung Internet, 768 and 1920 are **N/V** here; they need real devices or BrowserStack |
| README (setup, content, images, flags, form provider, TODOs) | Not audited | Lead-owned. Not part of this audit |

### Non-negotiable rules

| Rule | Status | Notes |
|---|---|---|
| Only facts from CONTENT; unknowns are TODO/null | PASS | JSON-LD and meta omit every null: no geo, no Sunday hours, no Google URL in sameAs, no rating. The rendered page shows only site.ts facts. Null links (Google reviews, "Leave us a review") are hidden. The clinic illustration's alt is "Illustration of a modern dental chair", so it no longer implies the real clinic |
| Ratings live only in `trust` | PASS | |
| No AggregateRating / Review markup | PASS | Asserted in `src/lib/seo.test.ts` and checked in the built HTML |
| Every animation respects reduced motion | PASS | Under `prefers-reduced-motion: reduce` at 360 and 1280: Lenis is not started, no 3D canvas is created, the intro is marked done, the preloader is hidden, and no text, link or button is left below 0.5 effective opacity after a full scroll |
| Content visible before JS | PASS | No inline `opacity:0` or `visibility:hidden` in `out/index.html` |
| No AI or stock imagery presented as the clinic, doctors or results | PASS | Photos are lifestyle only, with honest alt text. D11 is fixed: at HEAD `81a5b94` only `hero-image`, `hero-image-mobile` and `about-care` remain, and their bottom-right corners are clean (checked on the largest outputs of each) |
| Fully static, no backend | PASS | |

### SEO (PROMPT.md › SEO)

| Item | Status | Notes |
|---|---|---|
| metadataBase `https://www.a2zdentalcare.net` | PASS | |
| Title + template | PASS | `A2Z Dental Care \| Best & Affordable Dental Clinic in Pallikaranai`, template `%s \| A2Z Dental Care` |
| Description ≤ 155 chars | PASS | 155 chars. Lead dropped the trailing period from the PROMPT.md text, which was 156 chars |
| Keywords | PASS | All 13 phrases |
| Canonical | PASS | `https://www.a2zdentalcare.net/` (trailing slash matches `trailingSlash: true`) |
| robots index/follow, max-image-preview large | PASS | `robots: index, follow`. `googlebot` adds `max-image-preview:large, max-snippet:-1, max-video-preview:-1` |
| Open Graph: website, en_IN, site_name, 1200×630 image | PASS | `og:image` = `https://www.a2zdentalcare.net/og-image.png` (PNG, 1200×630). It shows the logo, the headline and "400+ Google reviews", set in Montserrat (OFL fonts committed under `src/app/og-image.png/fonts/`, used at build time only, never shipped to the client) |
| Twitter summary_large_image, site/creator @A2ZDentalCaree | PASS | |
| favicon.ico, icon.svg, apple-touch-icon, manifest.webmanifest | PASS | All referenced files exist in `out/`. The manifest has id, scope, `lang: en-IN`, standalone display, and icons: svg, 192, 512 and maskable 512 |
| theme-color `#2E7DBE` | PASS | |
| `<html lang="en-IN">` | PASS | |
| geo.region IN-TN, geo.placename | PASS | geo.position and ICBM are omitted until coordinates are confirmed (TODO) |
| JSON-LD Dentist with all listed fields | PASS | One `@graph`. `@type: ["Dentist","MedicalClinic"]` so that `availableService` and `medicalSpecialty` are valid schema.org properties. PostalAddress is split exactly as specified. Opening hours: two slots, Mon–Sat. `hasMap` uses the directions URL until the place URL is known. sameAs has 4 links (Google is null). 6 areaServed places. 9 MedicalProcedure services. Slogan, priceRange `₹`, currenciesAccepted INR, paymentAccepted |
| Person per doctor; hasCredential BDS only for Dr. Mareeswari | PASS | 8 Person nodes, each with `worksFor` → `#dentist` |
| WebSite, BreadcrumbList, FAQPage | PASS | Plus a WebPage node linking them. The breadcrumb has one item (Home) because the site is a single page |
| FAQPage text = visible FAQ | PASS | Both render site.ts `faq` verbatim (8 Q&As). Asserted in tests |
| sitemap.ts / robots.ts static-export compatible | PASS | `force-static`. `robots.txt` points to the sitemap. `sitemap.xml` lists `/` and the OG image |
| Exactly one H1 | PASS | "Best Dental Clinic in Pallikaranai" |
| H2s use the keywords naturally | PASS (advisory) | 9 of 11 section H2s include a location or dental keyword. No location keyword in: "Our treatments and what patients love" (marquee) and "Loved by 400+ patients on Google" (PROMPT-mandated). The footer column headings (Treatments, Hours, Contact, Follow us) are H2s; acceptable |
| `<main>`, `<nav>`, `<section aria-labelledby>`, `<address>` | PASS | 1 `main#main`, 2 `nav`, 12 sections all labelled by existing ids, 2 `address` |
| Descriptive alt text with location context | PASS | All 16 `<img>` have alt, width and height |
| NAP identical across page, footer and schema | PASS | The full address appears verbatim 3× in page text (both `<address>` elements and the footer), with no near-miss variants. Phone `+91 89395 96662` is identical in page, footer and JSON-LD `telephone`. Schema address parts equal site.ts |

### Accessibility (PROMPT.md › ACCESSIBILITY)

| Item | Status | Notes |
|---|---|---|
| Full keyboard support | PASS | Tab order is logical: skip link, then CTAs, then rating badges, then marquee pause, then the services scroller, then cards. Dialogs and the sheet trap focus, close on Escape, and return focus to the trigger (D9 fixed in `6ce67f4`) |
| Visible focus rings | PASS | 3px outline, or a ring via box-shadow, on every focused control sampled |
| Skip-to-content link | PASS | First Tab stop, visible on focus, moves to `#main` |
| ARIA on carousels and dialogs | PASS | Dialog is labelled ("Invisalign in Pallikaranai"); the carousel region has a roledescription. Lighthouse found no ARIA issues |
| 44px minimum touch targets | PASS | 0 interactive elements under 44px at 360px |
| `aria-live` form errors | PASS (static) | Not exercised through a full form submission in this run |
| Pause controls on marquee and carousels | PASS | "Pause scrolling text" and carousel pause controls are present |
| No meaning conveyed by colour alone | PASS | Open/closed badge uses text ("Closed · opens 5:30 PM") as well as the dot |
| Contrast AA | PASS | Lighthouse color-contrast passes |

## 3. Defects

| # | Severity | Defect | Owner | Status |
|---|---|---|---|---|
| D1 | Blocker | TS5097 `.ts` import extensions broke typecheck and build | sections-b | **Fixed** (Run 1b) |
| D2 | High | Initial JS over budget (Run 1: 316.5 KB including nomodule; Run 1b: 233.3 KB excluding it) | lead, sections-a, sections-b | **Fixed**: now 174.9 KB. Changes: LazyMotion with async domMax (`m.*`), lazy zod resolver, FAQ moved to native `<details>`, lazy Radix Dialog/Sheet, flagged-off features stripped through `compiler.define`. Headroom is only about 5 KB, so new dependencies need care |
| D3 | High (a11y) | SplitText `aria-label` on About `<p>` | sections-a | **Fixed** (`aria: "none"`) |
| D4 | High (a11y) | About words dimmed to opacity 0.18 (1.43:1 contrast) | sections-a | **Fixed** (colour tween instead) |
| D5 | Medium (a11y) | ReviewsCarousel `<li role="group">` broke list semantics | sections-b | **Fixed** (Lighthouse a11y 100) |
| D6 | Medium (perf) | ₹ (U+20B9) pulled in latin-ext font files (about 150 KB) | lead | **Fixed and verified**: "Rupee" local `@font-face`. No latin-ext requested at 412 or 360 |
| D7 | Low (perf) | Mobile hero image is the LCP element, not the H1 | lead | **Fixed**: `fetchpriority="high"`. LCP is 2.0 s at 412 (image) and 0.9 s at 360 (H1) |
| D8 | Low | OG image used the fallback font | seo-qa | **Done**: Montserrat Bold/SemiBold plus OFL.txt, build-time only |
| D9 | Medium (a11y, WCAG 2.4.3) | After closing the Services dialog (360 and 1280) or the mobile nav sheet (360), focus goes to `<body>` instead of the trigger. Reproduced 2/2 times in each case. Both are lazy-loaded and opened through controlled `open` with no Radix Trigger, so Radix has nothing to restore focus to. Fix: `onCloseAutoFocus={(e) => { e.preventDefault(); triggerRef.current?.focus(); }}` in `ServicesDialog.tsx` and `NavMobileMenu.tsx` | sections-a | **Fixed and verified** (`6ce67f4`): `onCloseAutoFocus` refocuses the opener. Focus returns to "Learn more about Invisalign" at 360 and 1280 and to "Open menu" at 360, 2/2 each. Refocus is skipped when a menu link or "Book this treatment" closes it |
| D10 | Low (visual) | At 360px the footer outlined wordmark is clipped and reads "A2Z DENTAL CAR". `FooterBits.tsx:74` `clamp(2.25rem,9.5vw,9rem)` has a 36px floor, wider than the ~312px content box. Fix: e.g. `clamp(1.5rem,8vw,9rem)` | sections-b | **Fixed and verified** (`6ce67f4`): the wordmark fits at 320px (280/280px) and 360px (320/320px) |
| D11 | Medium (quality) | Generator marks were visible on the previous desktop hero, treatment photo accents and `about-care` | lead | **Fixed and visually verified**: hero replaced with the newly supplied image; treatment photos removed; About pipeline trims 6% from the right and bottom before resizing |

## 4. Remaining clinic TODOs (from `clinicTodos` in site.ts)

These are omitted from the page and the schema until the clinic confirms them:

1. Sunday hours (must match the Google Business Profile exactly). Schema adds Sunday automatically once `hours.sunday` is set.
2. Exact current Google rating. It is never emitted as AggregateRating, even once known.
3. Google Maps / reviews URL and "write a review" URL. Once set, `socials.google.href` joins `sameAs`, `clinic.maps.placeUrl` replaces the directions URL in `hasMap`, and the "Read all reviews on Google" and "Leave us a review" links appear.
4. Verbatim Google review text (Krishna Hariharan, Akhil Jacob John, Sugashree) plus 3–5 more recent reviews.
5. Qualifications and real photos for all doctors (only Dr. Mareeswari's BDS is confirmed). Each confirmed qualification adds `hasCredential` automatically.
6. Confirm Dr. Mareeswari "previously practised in the UK" before using it.
7. Map coordinates (lat/long) from the Google Maps pin. Setting `clinic.geo` adds `geo.position`, `ICBM` and JSON-LD `geo` automatically.
8. UPI / GPay acceptance. If yes, update `clinic.payment.schema`.
9. Current consultation fee (₹300 per Practo).
10. Real clinic photos (enables the gallery) and consented before/after photos (enables smile transformations).

## 5. How to reproduce

```bash
npm run typecheck && npm run lint && npm test
npm run build
npx serve out -l 4173            # in one terminal
# mobile (default 412×823, DPR 1.75)
npx lighthouse http://localhost:4173/ --form-factor=mobile \
  --only-categories=performance,accessibility,best-practices,seo \
  --chrome-flags="--headless=new" --view
# mobile 360, DPR 3
npx lighthouse http://localhost:4173/ --form-factor=mobile --screenEmulation.mobile \
  --screenEmulation.width=360 --screenEmulation.height=780 --screenEmulation.deviceScaleFactor=3 \
  --chrome-flags="--headless=new" --view
# desktop 1280
npx lighthouse http://localhost:4173/ --preset=desktop \
  --screenEmulation.width=1280 --screenEmulation.height=800 --chrome-flags="--headless=new" --view
curl -sI http://localhost:4173/og-image.png | grep -i content-type   # expect image/png
```

If headless Chrome fails with Mach-port or sandbox errors on another machine, run the same commands from a normal macOS terminal, or use Chrome DevTools › Lighthouse on `http://localhost:4173/`.

After deploying, also run:

- Google Rich Results Test: https://search.google.com/test/rich-results (expect Local business / Dentist and FAQ detected, with no errors)
- Schema Markup Validator: https://validator.schema.org/
- Social previews: the Facebook Sharing Debugger and the X Card Validator should both show the 1200×630 OG image
- Real-device checks on iOS Safari, Firefox and Samsung Internet at 360/768/1280/1920

## 6. Navigation and image follow-up (2026-12-08)

- Fixed the mobile/tablet sheet's transparent background: `tailwind-merge` treated
  `bg-aurora` as a background colour and removed `bg-porcelain`. The `noise` utility also
  introduced relative positioning on a fixed overlay. The sheet now keeps its fixed positioning
  and opaque porcelain surface, with the aurora in a separate decorative child.
- Browser assertions at 360, 768 and 1023px, each with normal and reduced motion:
  the sheet covers the viewport, computes to `position: fixed` and
  `background-color: rgb(247, 250, 252)`, has no horizontal page overflow, traps keyboard focus,
  closes on Escape and restores focus to its opener. Mobile and tablet screenshots visually
  confirm there is no underlying page content showing through. Tablet treatment-link navigation
  also closes the sheet and reaches `#services`.
- Replaced the hero with `raw/hero-image.png`, generated AVIF/WebP desktop and mobile crops
  without upscaling, and visually checked the crop. Art-directed source selection passes at
  360, 768, 1280 and 1920px. Mobile AVIF is at most 32.6 KB; WebP at most 47.4 KB.
- All nine treatment cards and the tested treatment dialogs use SVG illustrations only.
  Dialog open/close, focus restoration and booking prefill pass at 360 and 1280px.
- Deleted the retired raw hero/treatment PNGs and all 38 retired generated image files.
  No retired image-name or accent-photo references remain in repository source or documentation;
  the rebuilt export contains only the new hero and About photo variants.
- Reprocessed and visually checked the About image to resolve D11. Completed the README's
  content, images, flags, form-provider and clinic-confirmation instructions.
- `npm run build`, `npm run typecheck`, `npm run lint`, `npm test` (33/33),
  targeted Prettier checks and `git diff --check` pass.
- Fresh mobile Lighthouse: **100 Performance / 100 Accessibility / 100 Best Practices /
  100 SEO**, LCP **1.7s**, CLS **0**, TBT **10ms**, **0 console errors**.
  Initial image transfer is **48.9 KB**; initial module JS is **173.7 KB gzipped**.

These are Chromium checks, not new real-device Safari, Firefox or Samsung Internet results.
Clinic confirmations and the external Google validators listed above still require follow-up.
