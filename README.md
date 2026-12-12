# A2Z Dental Care: website

Static Next.js site for A2Z Dental Care, Pallikaranai, Chennai. Spec: [PROMPT.md](PROMPT.md). Team rules: [CLAUDE.md](CLAUDE.md).

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # runs the image pipeline, then exports static site to out/
npm run typecheck && npm run lint
```

Requires Node.js >=20.9. Deploy the contents of `out/` to a static host; no backend is required.

### Apache / Hostinger

`out/` ships with two `.htaccess` files: `public/.htaccess` (the site's 404 page, no-cache HTML so
a new upload shows at once, compression) and `out/_next/static/.htaccess`, written by the
`postbuild` script, which caches the hashed build files for a year. To deploy, zip the contents of
`out/` (not the folder itself, and include hidden files), upload it to `public_html`, extract it
there and purge Hostinger's cache.

## Editing content

All clinic copy, contact details, services, hours and unknown facts are in
[`src/content/site.ts`](src/content/site.ts). Update ratings and review counts in its `trust`
object. Keep unconfirmed values `null`; do not invent review text, credentials or clinic photos.
SEO metadata and JSON-LD derive from this content. Run `npm test` after factual changes.

## Images

Put source PNGs in the git-ignored `raw/` directory, then run `npm run images`. Commit the
generated AVIF/WebP files in `public/images/` and `src/content/images.generated.ts`, not the PNGs.
The pipeline also runs before every build. Fresh clones can build without raw sources by
retaining the committed generated images.

- Hero: no photo. The copy and the 3D tooth fill the hero (full viewport height on phones,
  full container width on desktop).
- About: `raw/about-care.png`, cropped to 3:2 after trimming the generator mark.
- Treatments: SVG illustrations only, shared by cards and treatment dialogs. No photo accents.
- Clinical lead avatar: the gradient ring rotates continuously every 8 seconds; the monogram
  stays still. Reduced-motion preferences disable rotation; other doctor avatars remain static.

Jobs, crop overrides, widths and quality settings live in
[`scripts/optimize-images.mjs`](scripts/optimize-images.mjs). Revisit manual crop coordinates
when replacing a source with different dimensions. The script fails if image budgets are
exceeded; mobile hero variants must stay within 70 KB, other images within 40 KB at 768w,
and no image may exceed 200 KB.

## Feature flags

[`src/lib/flags.ts`](src/lib/flags.ts) controls the clinic gallery and before/after slider.
Both are off until real clinic images and consented patient photos exist. Supply those assets
and their content before enabling a flag. Flags are inlined at build time, so rebuild afterward.

## Booking provider

By default the booking form opens WhatsApp with a prefilled request; the visitor must send it
and the clinic must confirm. An email link is also available.

To enable an optional provider, set these variables before building:

```dotenv
NEXT_PUBLIC_FORM_PROVIDER=formspree
NEXT_PUBLIC_FORM_ENDPOINT=https://formspree.io/f/YOUR_FORM_ID
```

For Web3Forms use `NEXT_PUBLIC_FORM_PROVIDER=web3forms`,
`NEXT_PUBLIC_FORM_ENDPOINT=https://api.web3forms.com/submit`, and
`NEXT_PUBLIC_FORM_ACCESS_KEY` with the provider's public access key. These values are included
in the browser bundle: never put private credentials in them. A failed provider request falls
back to WhatsApp with a visible notice. Configure the provider's allowed origins and privacy
requirements before deployment.

## Verification

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm start
```

Check mobile/tablet navigation, treatment dialogs, booking prefill and reduced motion at
360 / 768 / 1280 / 1920px. Historical performance results and device limitations are in
[`docs/QA-REPORT.md`](docs/QA-REPORT.md).

## Facts and assets awaiting clinic confirmation

- Sunday hours, matching the Google Business Profile.
- Exact current Google rating.
- Google Maps/reviews URL and "write a review" URL.
- Verbatim reviews for Krishna Hariharan, Akhil Jacob John and Sugashree, plus 3–5 recent reviews.
- Qualifications and real photos for all doctors; only Dr. Mareeswari's BDS is confirmed.
- Whether Dr. Mareeswari previously practised in the UK.
- Map coordinates from the clinic's Google Maps pin.
- UPI/GPay acceptance.
- Current consultation fee (₹300 per Practo).
- Real clinic photos and consented before/after photos.
