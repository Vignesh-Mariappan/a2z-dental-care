# QA report: A2Z Dental Care website

Owner: seo-qa. Checked against PROMPT.md (NON-NEGOTIABLE RULES, SEO, ACCESSIBILITY, DELIVERABLES & ACCEPTANCE CRITERIA).

**Status: Run 1b (pre-integration, 2026-12-08).** Sections were still being built by sections-a and sections-b. This report will be re-run after lead integrates and the defects below are fixed.

Run 1b re-checked the tree after the first fixes landed. The repo now passes `npm run typecheck`, `npm run lint` and `npm test` (D1 fixed). D3 and D4 are fixed, so Accessibility rose from 90 to 96. Initial JS fell from 316.5 KB to 271.8 KB gz but is still over budget. The OG image now uses Montserrat (D8 done).

How this run was produced:

- The repo's `npm run build` was blocked by a TS5097 typecheck error in sections-b's files (D1). To audit anyway, the current tree was copied to a scratch folder, the four `.ts` import extensions were removed there, and `next build` was run. No repo files were changed for this.
- Static audit: a script parses `out/index.html` (headings, landmarks, aria, NAP, meta, JSON-LD, JS gzip sizes, image candidates at 360px).
- Initial JS is measured, as agreed with lead, as the gzip -9 sum of the **non-`nomodule`** `<script src>` files referenced by `out/index.html`. This matches the Phase 0 baseline of 146 KB. The `nomodule` polyfill is listed on its own line. Run 1 counted it, which is why Run 1 showed 316.5 KB and Run 1b showed 271.8 KB.
- Lighthouse 13.7.0, mobile preset (412×823, DPR 1.75, simulated throttling), headless Chrome against `npx serve out`. Headless Chrome **did** work in this sandbox. Scores are the median of 3 runs (all 3 runs were identical).

## 1. Scores and budgets

| Metric | Budget (PROMPT.md) | Run 1 | Result |
|---|---|---|---|
| Lighthouse Performance (mobile) | ≥ 90 | 99 | PASS |
| Lighthouse Accessibility | ≥ 95 | 96 (Run 1: 90) | PASS. D5 still open |
| Lighthouse Best Practices | ≥ 95 | 100 | PASS |
| Lighthouse SEO | = 100 | 100 | PASS |
| LCP | < 2.5 s | 2.0 s (element: hero `<img>` hero-smile-mobile-960.avif) | PASS, but see D7 |
| CLS | < 0.05 | 0 | PASS |
| TBT (lab proxy for INP) | INP < 200 ms | 0 ms | PASS (INP needs field data) |
| FCP / Speed Index | n/a | 0.9 s / 2.3 s | n/a |
| Initial JS, gzipped (non-`nomodule` scripts in `out/index.html`) | ≤ 180 KB | **233.3 KB** (12 scripts) | **FAIL** (D2; lead reports ~204 KB and falling) |
| `nomodule` polyfill (not downloaded by modern browsers; reported separately) | n/a | 38.5 KB gz | n/a |
| Largest image request at 360px (AVIF, DPR 1.75 / 2 / 3) | ≤ 70 KB | 47.3 KB (hero-smile-mobile-960.avif at DPR 3) | PASS |
| Image transfer on first mobile load | ≤ 250 KB | 63.2 KB | PASS |
| Total transfer on first mobile load | n/a | 701 KB (fonts 233 KB, see D6) | n/a |
| Console errors | 0 | 0 (Lighthouse `errors-in-console`) | PASS |

A note on Lighthouse: the very first cold run scored Performance 75, with one 1.3 s "Unattributable" long task. The three runs after that all scored 99 with TBT 0 ms, so the first run is treated as cold-start noise. Re-check this after integration.

### Initial JS breakdown (approximate)

This comes from a source-map build of the scratch copy. Each chunk's gzip size is split across packages in proportion to their share of that chunk's original source, so the numbers are estimates.

| Package | ≈ KB gz |
|---|---|
| next (framework + react-dom) | 130 (plus a 38.5 KB chunk with no map, likely framework) |
| motion-dom + framer-motion (full `motion.*` components) | 34 + 8.5 |
| zod (BookingForm) | 31 |
| react-hook-form (BookingForm) | 16 |
| tailwind-merge | 12 |
| radix (dialog, accordion, dismissable-layer, focus-scope, …) | ≈ 13 |
| lucide-react | 2.6 |
| site.ts content | 3 |

## 2. Acceptance checklist

PASS = verified in this run · FAIL = defect logged · N/V = not verifiable here (reason given) · PENDING = re-check after integration.

### Deliverables & acceptance criteria

| Criterion | Status | Evidence / notes |
|---|---|---|
| `npm run build` outputs a static `out/` | PASS | D1 fixed. The build exports `/`, `/_not-found`, `/manifest.webmanifest`, `/og-image.png`, `/robots.txt` and `/sitemap.xml`, all marked ○ Static |
| Lighthouse budget on mobile | PASS | Run 1b: 99 / 96 / 100 / 100 |
| No image request > 70 KB at 360px | PASS | Max is 47.3 KB |
| Image budgets: total first mobile load ≤ 250 KB | PASS | 63.2 KB |
| Passes Google Rich Results Test (Dentist, FAQ) | N/V | Needs Google's online tool. JSON-LD parses and has the required properties. Run https://search.google.com/test/rich-results on the deployed URL. Note: since 2023 Google shows FAQ rich results only for well-known government and health sites, so FAQ markup may be valid but not displayed |
| Zero console errors | PASS | Lighthouse found no console errors on load. Interactions (dialogs, form, carousels) not yet exercised: PENDING |
| No layout shift from fonts or images | PASS | CLS 0. next/font fallbacks are metric-matched. Every `<img>` has width and height |
| Chrome, iOS Safari, Firefox, Samsung Internet at 360/768/1280/1920 | N/V | Only headless Chrome is available here. Needs manual testing on devices or BrowserStack |
| README with setup / content / images / flags / form provider / TODOs | PENDING | Lead-owned |

### Non-negotiable rules

| Rule | Status | Notes |
|---|---|---|
| Only facts from CONTENT; unknowns are TODO/null | PASS (SEO layer) | JSON-LD/meta omit every null: no geo, no Sunday hours, no Google URL in sameAs, no rating. Visible copy review: PENDING |
| Ratings live in `trust` | PASS | |
| No AggregateRating / Review markup | PASS | Asserted in `src/lib/seo.test.ts` and checked in built HTML |
| Every animation respects reduced motion | PENDING | Re-check after integration (emulate `prefers-reduced-motion: reduce`) |
| Content visible before JS (no `opacity:0` in SSR) | PASS | No inline `opacity:0` or `visibility:hidden` in `out/index.html` |
| Fully static, no backend | PASS | |

### SEO (PROMPT.md › SEO)

| Item | Status | Notes |
|---|---|---|
| metadataBase `https://www.a2zdentalcare.net` | PASS | |
| Title + template | PASS | `A2Z Dental Care \| Best & Affordable Dental Clinic in Pallikaranai`, template `%s \| A2Z Dental Care` |
| Description ≤ 155 chars, exact text | PASS | 155 chars. Lead dropped the trailing period from the PROMPT text, which was 156 chars |
| Keywords | PASS | All 13 phrases |
| Canonical | PASS | `https://www.a2zdentalcare.net/` (trailing slash matches `trailingSlash: true`) |
| robots index/follow, max-image-preview large | PASS | `robots: index, follow`. `googlebot` adds `max-image-preview:large, max-snippet:-1, max-video-preview:-1` |
| Open Graph: website, en_IN, site_name, 1200×630 image | PASS | `og:image` = `/og-image.png`, served as `image/png` (verified with `curl -I`) |
| Twitter summary_large_image, site/creator @A2ZDentalCaree | PASS | |
| favicon.ico, icon.svg, apple-touch-icon, manifest.webmanifest | PASS | All referenced files exist in `out/` |
| theme-color `#2E7DBE` | PASS | |
| `<html lang="en-IN">` | PASS | |
| geo.region IN-TN, geo.placename | PASS | geo.position and ICBM are omitted until coordinates are confirmed (TODO) |
| JSON-LD Dentist (all listed fields) | PASS | One `@graph`. `@type: ["Dentist","MedicalClinic"]` so that `availableService` and `medicalSpecialty` are valid schema.org properties. PostalAddress split exactly as specified. Two opening-hours slots, Mon–Sat. hasMap = directions URL until the place URL is known. sameAs has 4 links (Google is null). 6 areaServed places. 9 MedicalProcedure services |
| Person per doctor; hasCredential BDS only for Dr. Mareeswari | PASS | 8 Person nodes, each with `worksFor` → `#dentist` |
| WebSite, BreadcrumbList, FAQPage | PASS | Plus a WebPage node linking them. The breadcrumb has one item (Home) because the site is a single page |
| FAQPage text = visible FAQ | PASS | Both render site.ts `faq` verbatim (8 Q&As). Asserted in tests |
| sitemap.ts / robots.ts static-export compatible | PASS | `force-static`. `robots.txt` → sitemap URL. `sitemap.xml` → `/` + image |
| Exactly one H1 | PASS | "Best Dental Clinic in Pallikaranai" |
| H2s use keywords naturally | PASS (advisory) | 11 section H2s; 9 include a location keyword. "Our treatments and what patients love" (marquee) has none; "Loved by 400+ patients on Google" has none but is PROMPT-mandated. Footer column headings (Treatments/Hours/Contact/Follow us) are H2s |
| `<main>`, `<nav>`, `<section aria-labelledby>`, `<address>` | PASS | 1 `main#main`, 2 `nav`, 12 sections all labelled by existing ids, 2 `address` |
| Descriptive alt text with location context | PASS | All 16 `<img>` have alt. The clinic illustration's alt is now "Illustration of a modern dental chair", so it no longer implies the real clinic |
| NAP identical across page, footer and schema | PASS | Full address appears verbatim 3× in page text (both `<address>` elements and the footer), with no variants. Phone `+91 89395 96662` is identical in page, footer and JSON-LD `telephone`. Schema address parts equal site.ts |

### Accessibility (PROMPT.md › ACCESSIBILITY)

| Item | Status | Notes |
|---|---|---|
| Skip-to-content link | PASS | Targets `#main`, which exists |
| ARIA on carousels and dialogs | **FAIL** | D5 (reviews carousel list semantics) still open. Dialogs: PENDING |
| No prohibited ARIA | PASS | D3 fixed |
| Contrast AA | PASS | D4 fixed |
| Keyboard support, visible focus, 44px targets, aria-live form errors, pause controls | PENDING | Manual keyboard pass after integration |
| No duplicate ids; `target=_blank` has rel=noopener | PASS | |

## 3. Defects

| # | Severity | Defect | Owner | Status |
|---|---|---|---|---|
| D1 | Blocker | `npm run typecheck` / `npm run build` fail with TS5097: `src/lib/hours.ts`, `hours.test.ts`, `whatsapp.ts` and `whatsapp.test.ts` import with a `.ts` extension. Lead's `scripts/test-resolve.mjs` makes extensionless imports work under `npm test` | sections-b | **Fixed** (Run 1b) |
| D2 | High | Initial JS is 233.3 KB gz excluding the nomodule polyfill (Run 1 counted it: 316.5 KB; budget 180). Main fixable parts: zod ≈ 31 + react-hook-form ≈ 16 from static imports in `BookingForm.tsx:7-9` (lazy-load the schema/resolver); full `motion.*` components ≈ 34–42 (move to `LazyMotion` + `m.*` in `MotionProvider`, a contract change for all sections). Even with both, about 240 KB remains, so the framework share needs another look | sections-b (zod/RHF), lead (motion) | **In progress**: LazyMotion with async domMax (`m.*` only); FAQ moved to native `<details>`; Radix Dialog/Sheet being lazy-loaded; flagged-off features stripped through `compiler.define` |
| D3 | High (a11y) | `aria-prohibited-attr`: SplitText `aria: "auto"` puts `aria-label` on About's `<p data-about-words>` (`AboutMotion.tsx:23`). Fix: `aria: "none"`, or split an inner span | sections-a | **Fixed** (Run 1b): `aria: "none"` |
| D4 | High (a11y) | `color-contrast`: About words start at opacity 0.18 (`AboutMotion.tsx:27`), which measures 1.43:1. Fix: tween color from an AA token, or keep opacity at 0.8 or higher | sections-a | **Fixed** (Run 1b): colour tween #5b6676 → #1a2436 |
| D5 | Medium (a11y) | `list`: `ReviewsCarousel.tsx` `<li role="group">` breaks list semantics. Fix: move role/roledescription to an inner `<div>` | sections-b | Reported |
| D6 | Medium (perf) | The ₹ glyph (U+20B9) is in Google Fonts' latin-ext range, so the page downloads latin-ext files for both Inter (83.6 KB) and Montserrat (66.9 KB), about 150 KB of extra font bytes. Fix: in `globals.css`, a `@font-face { font-family: "Rupee"; src: local("Roboto"), local("Noto Sans"), local("SF Pro Text"), local("Segoe UI"), local("Helvetica Neue"); unicode-range: U+20B9; }` placed first in the font stacks, so ₹ comes from a system font and latin-ext is never requested | lead | **Fix landed** (Rupee `@font-face` with local fonts, unicode-range U+20B9, first in --font-sans/--font-display). Verify in the final rerun that no latin-ext woff2 is requested at 360px |
| D7 | Low (perf) | LCP element is the mobile hero image (`hero-smile-mobile-960.avif`, picked at DPR 1.75 because 720w < 721px), not the H1 as PROMPT.md intends. LCP is still 2.0 s. Options: `fetchpriority="high"` on the mobile hero `<img>` (HeroImage, lead), or a smaller visual hero on mobile so the H1 wins | lead / sections-a | **Fix landed**: HeroImage defaults to `fetchPriority="high"`. PROMPT allows this when the image is the LCP element. The 960w pick stays (47 KB, under budget) |
| D8 | Low | OG image text used next/og's bundled Geist because Montserrat wasn't in the repo | seo-qa | **Done**: lead approved it. Montserrat-Bold.ttf, Montserrat-SemiBold.ttf and OFL.txt were downloaded from upstream (github.com/JulietaUla/Montserrat) into `src/app/og-image.png/fonts/`. They are read at build time only; nothing from `fonts/` appears in `out/` or the client bundle |

## 4. Remaining clinic TODOs (from `clinicTodos` in site.ts)

These are omitted from the page and the schema until the clinic confirms them:

1. Sunday hours (must match the Google Business Profile exactly). Schema adds Sunday automatically once `hours.sunday` is set.
2. Exact current Google rating. Never emitted as AggregateRating, even once known.
3. Google Maps / reviews URL and "write a review" URL. Once set, `socials.google.href` joins `sameAs` and `clinic.maps.placeUrl` replaces the directions URL in `hasMap`.
4. Verbatim Google review text (Krishna Hariharan, Akhil Jacob John, Sugashree) plus 3–5 more recent reviews.
5. Qualifications and real photos for all doctors (only Dr. Mareeswari's BDS is confirmed). Each confirmed qualification adds `hasCredential` automatically.
6. Confirm Dr. Mareeswari "previously practised in the UK" before using it.
7. Map coordinates (lat/long). Setting `clinic.geo` adds `geo.position`, `ICBM` and JSON-LD `geo` automatically.
8. UPI / GPay acceptance. If yes, update `clinic.payment.schema`.
9. Current consultation fee (₹300 per Practo).
10. Real clinic photos (enables the gallery) and consented before/after photos.

## 5. How to reproduce

```bash
npm run typecheck && npm run lint && npm test
npm run build
npx serve out -l 4173            # in one terminal
npx lighthouse http://localhost:4173/ --form-factor=mobile \
  --only-categories=performance,accessibility,best-practices,seo \
  --chrome-flags="--headless=new" --view
curl -sI http://localhost:4173/og-image.png | grep -i content-type   # expect image/png
```

If headless Chrome fails with Mach-port or sandbox errors, run the same commands from a normal macOS terminal, or use Chrome DevTools › Lighthouse (Mobile, Navigation) on `http://localhost:4173/`.

After deploying, also run:

- Google Rich Results Test: https://search.google.com/test/rich-results (expect Local business / Dentist and FAQ detected, with no errors)
- Schema Markup Validator: https://validator.schema.org/
- Social previews: the Facebook Sharing Debugger and the X Card Validator should both show the 1200×630 OG image
