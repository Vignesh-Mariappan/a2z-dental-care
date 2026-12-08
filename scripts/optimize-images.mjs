#!/usr/bin/env node
/**
 * Build-time image pipeline (PROMPT.md › IMAGE PIPELINE). Owner: lead.
 *
 *   npm run images   (also runs automatically as `prebuild`)
 *
 * raw/{name}.png → public/images/{job}-{width}.{avif,webp} + src/content/images.generated.ts
 * - crop to aspect (fit: cover, attention strategy, or a manual `extract` override)
 * - sRGB, metadata stripped, AVIF q50 effort 6 + WebP q75, never upscales
 * - 16px base64 WebP blur placeholder per job
 * - budget table: mobile hero ≤ 70 KB, others ≤ 40 KB @768w, nothing > 200 KB
 *
 * Missing raw sources (e.g. fresh clone: /raw is git-ignored) are skipped and the existing
 * committed outputs + manifest entries are kept, so builds never fail for lack of raw files.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const RAW = join(ROOT, "raw");
const OUT = join(ROOT, "public", "images");
const MANIFEST = join(ROOT, "src", "content", "images.generated.ts");
const CACHE = join(ROOT, "node_modules", ".cache", "a2z-images.json");

const KB = 1024;
const BUDGET = { heroMobile: 70 * KB, at768: 40 * KB, max: 200 * KB };

/** @type {{ name: string; source: string; aspect: [number, number]; widths: number[]; extract?: { left: number; top: number; width: number; height: number }; budgetKey?: "heroMobile"; avif?: { quality?: number; effort?: number } }[]} */
const JOBS = [
  {
    name: "hero-smile",
    source: "hero-smile.png",
    aspect: [16, 9],
    widths: [960, 1280, 1920, 2560],
  },
  {
    name: "hero-smile-mobile",
    source: "hero-smile.png",
    aspect: [4, 5],
    widths: [480, 720, 960],
    // Keep the woman in frame (source 2720×1530; subject on the right third).
    extract: { left: 1330, top: 0, width: 1224, height: 1530 },
    budgetKey: "heroMobile",
  },
  {
    name: "family-kids",
    source: "family-kids.png",
    aspect: [4, 3],
    widths: [480, 768, 1080, 1440],
  },
  {
    name: "senior-smile",
    source: "senior-smile.png",
    aspect: [4, 5],
    widths: [480, 768, 1080, 1440],
    // Dense foliage: needs a lower AVIF quality to meet the 40 KB @768w budget.
    avif: { quality: 40 },
  },
  {
    name: "young-professional",
    source: "young-professional.png",
    aspect: [4, 5],
    widths: [480, 768, 1080, 1440],
  },
  { name: "about-care", source: "about-care.png", aspect: [3, 2], widths: [480, 768, 1080, 1440] },
];

const AVIF = { quality: 50, effort: 6 };
const WEBP = { quality: 75 };

mkdirSync(OUT, { recursive: true });
mkdirSync(dirname(CACHE), { recursive: true });

const previous = loadPreviousManifest();
const cache = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, "utf8")) : {};
const manifest = {};
const rows = [];
let failed = false;

for (const job of JOBS) {
  const src = join(RAW, job.source);
  if (!existsSync(src)) {
    if (previous[job.name]) {
      manifest[job.name] = previous[job.name];
      console.log(`· ${job.name}: raw/${job.source} missing, keeping committed outputs`);
    } else {
      console.warn(`! ${job.name}: raw/${job.source} missing and no previous output (skipped)`);
    }
    continue;
  }

  const hash = createHash("sha1")
    .update(readFileSync(src))
    .update(JSON.stringify({ job, AVIF, WEBP }))
    .digest("hex");
  const allExist = () =>
    previous[job.name]?.widths.every(
      (w) =>
        existsSync(join(OUT, `${job.name}-${w}.avif`)) &&
        existsSync(join(OUT, `${job.name}-${w}.webp`)),
    );
  if (cache[job.name] === hash && previous[job.name] && allExist()) {
    manifest[job.name] = previous[job.name];
    for (const w of previous[job.name].widths) rows.push(row(job, w));
    console.log(`· ${job.name}: unchanged (cached)`);
    continue;
  }

  const base = () => {
    let img = sharp(src, { failOn: "none" }).rotate();
    if (job.extract) img = img.extract(job.extract);
    return img;
  };
  const meta = await base().metadata();
  const srcW = job.extract ? job.extract.width : meta.width;
  const srcH = job.extract ? job.extract.height : meta.height;
  const [aw, ah] = job.aspect;
  // Largest crop of the source at the target aspect: the ceiling for output widths.
  const maxW = Math.floor(Math.min(srcW, (srcH * aw) / ah));
  const widths = job.widths.filter((w) => w <= maxW);
  const skipped = job.widths.filter((w) => w > maxW);
  if (skipped.length)
    console.log(`  ${job.name}: skipping ${skipped.join(", ")}w (would upscale; max ${maxW}w)`);

  for (const w of widths) {
    const h = Math.round((w * ah) / aw);
    const pipeline = () =>
      base()
        .resize(w, h, { fit: "cover", position: job.extract ? "centre" : sharp.strategy.attention })
        .toColorspace("srgb");
    await pipeline()
      .avif({ ...AVIF, ...job.avif })
      .toFile(join(OUT, `${job.name}-${w}.avif`));
    await pipeline()
      .webp(WEBP)
      .toFile(join(OUT, `${job.name}-${w}.webp`));
    rows.push(row(job, w));
  }

  const largest = widths.at(-1);
  const blur = await base()
    .resize(16, Math.round((16 * ah) / aw), {
      fit: "cover",
      position: job.extract ? "centre" : sharp.strategy.attention,
    })
    .toColorspace("srgb")
    .webp({ quality: 40 })
    .toBuffer();

  manifest[job.name] = {
    widths,
    width: largest,
    height: Math.round((largest * ah) / aw),
    aspectRatio: `${aw} / ${ah}`,
    blurDataURL: `data:image/webp;base64,${blur.toString("base64")}`,
  };
  cache[job.name] = hash;
  console.log(`✓ ${job.name}: ${widths.join(", ")}w`);
}

writeManifest(manifest);
writeFileSync(CACHE, JSON.stringify(cache, null, 2));

if (rows.length) {
  console.log("\nImage budgets");
  console.table(
    rows.map(({ job, width, avif, webp, limit, ok }) => ({
      job,
      width,
      avif: kb(avif),
      webp: kb(webp),
      limit: limit ? kb(limit) : "",
      ok: ok ? "✓" : "✗ OVER",
    })),
  );
  if (failed) {
    console.warn(
      "⚠ One or more images exceed the budget (PROMPT.md › IMAGE PIPELINE › Budgets). Tune quality or crop.",
    );
    process.exitCode = 1;
  }
}

function row(job, w) {
  const avif = statSync(join(OUT, `${job.name}-${w}.avif`)).size;
  const webp = statSync(join(OUT, `${job.name}-${w}.webp`)).size;
  // Budgets apply to what modern browsers fetch (AVIF); WebP is the fallback and is reported only.
  let limit = BUDGET.max;
  if (job.budgetKey === "heroMobile" && w <= 720) limit = BUDGET.heroMobile;
  else if (w === 768) limit = BUDGET.at768;
  const ok = avif <= limit && webp <= BUDGET.max;
  if (!ok) failed = true;
  return { job: job.name, width: w, avif, webp, limit, ok };
}

function kb(bytes) {
  return `${(bytes / KB).toFixed(1)} KB`;
}

function loadPreviousManifest() {
  if (!existsSync(MANIFEST)) return {};
  const text = readFileSync(MANIFEST, "utf8");
  const match = text.match(/export const images = (\{[\s\S]*?\}) as const satisfies/);
  try {
    return match ? JSON.parse(match[1]) : {};
  } catch {
    return {};
  }
}

function writeManifest(data) {
  const body = `/* eslint-disable */
// AUTO-GENERATED by scripts/optimize-images.mjs. Do not edit by hand. Run \`npm run images\`.

export interface GeneratedImage {
  /** Available widths for /images/{name}-{width}.{avif|webp}. */
  widths: readonly number[];
  /** Intrinsic size of the largest variant. */
  width: number;
  height: number;
  aspectRatio: string;
  /** 16px WebP blur placeholder. */
  blurDataURL: string;
}

export const images = ${JSON.stringify(data, null, 2)} as const satisfies Record<string, GeneratedImage>;

export type GeneratedImageName = keyof typeof images;
`;
  writeFileSync(MANIFEST, body);
}
