# A2Z Dental Care website: team rules

**Source of truth:** PROMPT.md. Read it fully before any work. Never invent clinic facts (ratings, years, degrees, prices, reviews, photos). Use `{/* TODO: confirm with clinic */}` placeholders.

## File ownership (edit ONLY files you own; message the owner to request changes)
- **lead**: package.json, all config files, src/app/page.tsx, src/app/layout.tsx, src/styles/globals.css, src/content/site.ts, src/components/motion/*, src/components/ui/*, src/lib/flags.ts, README.md
- **brand**: public/brand/*, public/illustrations/*, src/components/brand/* (Logo, LogoAssemble, illustrations), src/components/three/*, src/components/sections/Preloader.tsx
- **sections-a**: src/components/sections/{Nav,Hero,Stats,Marquee,About,WhyChooseUs,Services}.tsx
- **sections-b**: src/components/sections/{SmileTransform,Doctors,Reviews,OurClinic,Faq,Booking,Contact,Footer,FloatingActions}.tsx, src/lib/hours.ts, src/lib/whatsapp.ts
- **seo-qa**: src/lib/seo.ts, src/components/seo/*, src/app/{sitemap,robots,manifest}.ts, src/app/opengraph-image.tsx, docs/QA-REPORT.md

## Contracts
- Sections: default export, no props, all copy read from `src/content/site.ts`, root is `<section id="..." aria-labelledby="...">`.
- Animate only through the shared primitives in `src/components/motion/*`. Every animation respects `prefers-reduced-motion`. Content must be visible in the static HTML before JS runs.
- Need a new field in site.ts, a new design token or a new dependency? Message **lead**. Don't add it yourself.
- Teammates never run git commit. Only lead commits, after verifying.

## Definition of done (per task)
`npm run typecheck` and `npm run lint` pass · renders correctly at 360px and 1280px · no console errors · reduced-motion path works · no invented facts.
