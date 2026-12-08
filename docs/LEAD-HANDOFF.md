# Lead handoff: Phase 0 → Phase 1

Phase 0 is done and committed (`ae7b150 phase 0: foundation`, pushed to `origin/main`).
The previous lead session started in the parent folder, so `.claude/settings.json` (agent teams,
quality-gate hook, permission allowlist) never loaded. Phase 1 must run from a session started
**inside this folder**.

## What exists (read before spawning anyone)
- Stack: Next.js 16.5 (Turbopack, `output: 'export'`, `trailingSlash: true`), React 19.3, TS strict,
  Tailwind v4.3 (`@tailwindcss/turbopack`), shadcn/ui (button, dialog, accordion, sheet),
  motion 15, gsap 3.15 (SplitText included), lenis 1.3, R3F 9 + drei 10, react-hook-form + zod 4.
- Next 16 ships its own docs: `node_modules/next/dist/docs/`. Read them before using Next APIs
  (AGENTS.md says so). `cacheComponents` / `partialPrefetching` are off (unsupported with export).
- Scripts: `dev`, `images` (also `prebuild`), `build`, `typecheck`, `lint` (`--max-warnings=0`),
  `format`, `test` (`node --test "src/**/*.test.ts"`, Node 26 strips TS types natively).
- `npm run build` passes. Initial JS (module scripts) = **146 KB gz** of the 180 KB budget.
- Markdown is in `.prettierignore`. Never run Prettier on `*.md` (it corrupted PROMPT.md once).

## Contracts teammates must follow (put these in every spawn prompt)
1. **GSAP is lazy.** Never `import { gsap } from "gsap"` statically. Use
   `useGsap(({ gsap, ScrollTrigger, SplitText }) => {...}, deps, scopeRef)` or `loadGsap()` from
   `src/components/motion/gsap.ts`. A static import puts about 45 KB back into the initial bundle.
1a. **Motion is lazy too (Phase 1 decision).** No global Motion provider. Any Motion code in the
   initial tree costs ~15 KB gz (the `m` render core + motion-dom). Use Motion only inside lazily
   loaded islands, wrapped in `<MotionRoot>` (`src/components/motion/MotionRoot.tsx`: LazyMotion
   strict + domAnimation + `MotionConfig reducedMotion="user"`), with `m.*` only, never `motion.*`.
   The Nav active pill is CSS for this reason.
1b. **Feature flags strip code at build time.** next.config `compiler.define` inlines
   `process.env.A2Z_FLAG_GALLERY` / `A2Z_FLAG_BEFORE_AFTER` from `src/lib/flags.ts`. Gate with an inline
   `process.env.A2Z_FLAG_X === "true" ? (await import(...)).default : null` in an async server
   component. A plain `flags.x && <X/>` or next/dynamic still ships X's client code.
1c. **Initial JS** = gzipped sum of the non-nomodule scripts referenced by `out/index.html`. The
   Next/React framework floor is ~131 KB, so everything else must fit in ~49 KB.
2. **Reduced motion:** `usePrefersReducedMotion()` / `prefersReducedMotion()` from
   `src/components/motion/hooks.ts`. Server snapshot is `true` (nothing animates pre-hydration).
   Motion: see 1a (`<MotionRoot>` in lazy islands sets `<MotionConfig reducedMotion="user">`).
3. **Content visible before JS:** `<Reveal>`, `<SplitHeading>` and `<Counter>` only hide elements
   that start below the fold, after mount. Never ship `opacity:0` in SSR markup.
4. **Intro/preloader:** an inline boot script sets `<html data-intro="pending|done">` before paint
   (first visit per session, not reduced motion; failsafe at 1.4s). CSS shows `[data-preloader]`
   only while pending. The Preloader calls `markIntroDone()`. Hero intro animations use
   `<SplitHeading intro>` / `onIntroDone()`. See `src/components/motion/intro.ts`.
5. **Booking pre-fill:** `requestBooking(serviceId)` (Services dialog CTA) /
   `onBookingIntent(cb)` (Booking form), in `src/lib/booking-intent.ts`. The hash form is
   `#book?treatment=<ServiceId>`.
6. **Smooth scroll:** `useSmoothScroll()` returns the Lenis instance or null. Call `lenis.stop()`
   while dialogs/sheets are open, and put `data-lenis-prevent` on inner scrollers.
7. **Images:** `<ResponsiveImage name alt sizes>` and `<HeroImage>` in `src/components/media/`.
   Names come from `src/content/images.generated.ts`. No `next/image`.
8. **Tokens:** text colours that pass AA are `brand-blue-700`, `leaf-ink`, `teal-ink`, `signal`,
   `slate-text`. The logo colours (`brand-blue`, `leaf`, `teal`, `aqua`) are for decoration and
   gradients only. Utilities: `container-site`, `section-y`, `glass`, `glass-dark`, `noise`,
   `bg-aurora`, `bg-dot-grid`, `eyebrow`, `text-gradient-brand`, `tap-target`, `split-mask`.
   Type scale: `text-display`, `text-h2`, `text-h3`, `text-lead`. Button variants: `brand`,
   `whatsapp`, `glass`, plus the shadcn defaults. All sizes are ≥ 44px.
9. **Section ids** live in `sectionIds` in `site.ts`. Each section's root has `id={x.id}` and
   `aria-labelledby={`${x.id}-heading`}`.
10. Unknown facts are `null` in site.ts. Render nothing or a safe fallback, never an invented value.

## Lead-owned files not listed in CLAUDE.md's map
`scripts/*`, `src/components/media/*`, `src/lib/booking-intent.ts`, `src/lib/utils.ts`,
`src/content/images.generated.ts` (generated), `public/images/*` (generated), `docs/LEAD-HANDOFF.md`.

## Stubs to hand out
- **brand:** `brand/Logo.tsx` (variant: full | horizontal | mark | white), `brand/LogoAssemble.tsx`,
  `three/HeroTooth.tsx`, `three/HeroToothLoader.tsx` (poster + lazy slot used by Hero),
  `sections/Preloader.tsx`, `public/illustrations/*` (11 placeholders:
  `service-<ServiceId>.svg`, `hero-tooth-poster.svg`, `clinic-dental-chair.svg`).
- **sections-a:** Nav, Hero, Stats, Marquee, About, WhyChooseUs, Services.
- **sections-b:** SmileTransform, Doctors, Reviews, OurClinic, Faq, Booking, Contact, Footer,
  FloatingActions, `lib/hours.ts`, `lib/whatsapp.ts` (signatures fixed; implement + tests).
- **seo-qa:** `lib/seo.ts` (`siteMetadata`, `siteViewport`, `buildJsonLd`), `seo/JsonLd.tsx`,
  sitemap, robots, manifest, opengraph-image.

## Known issues to pass on
- seo-qa: `/opengraph-image` is exported with no file extension, so static servers send it with
  no content-type. Fix it, e.g. a static PNG or a route that produces a file with an extension.
- sections-b: the footer year is evaluated at build time. Compute it on the client, or accept that.
- Headless Chrome here fails (macOS sandbox / Mach-port permission errors), so screenshots and
  Lighthouse may need to run in a normal terminal or from the user's machine.
- Context7 was unreachable (fetch failed). shadcn needed `NODE_OPTIONS=--use-system-ca`.
- Raw photos were renamed from `Gemini_Generated_Image_*.png` to the PROMPT.md names.
- Sunday hours = `null` (unknown). The UI says "call to confirm"; schema omits Sunday.

## Next step
Run Phase 1 exactly as in the user's original instructions (spawn brand/Opus, sections-a/Sonnet,
sections-b/Sonnet, seo-qa/Opus; 5–6 tasks each with dependencies; lead only integrates, builds,
commits).

**User decision (2026-12-08): push every milestone commit to GitHub** (`git push` to
`origin/main`, https://github.com/Vignesh-Mariappan/a2z-dental-care) right after committing.
