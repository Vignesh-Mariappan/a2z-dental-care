/**
 * 1200×630 Open Graph / Twitter image, rendered ONCE at build time (`force-static`) and exported
 * as `out/og-image.png`. Owner: seo-qa.
 *
 * Why not `opengraph-image.tsx`: with `output: 'export'` that convention is written to
 * `out/opengraph-image` with no file extension, so static hosts serve it without an image
 * content type. A Route Handler whose segment is named `og-image.png` produces a real .png file.
 * Metadata points at it via `OG_IMAGE` in src/lib/seo.ts.
 *
 * Content (PROMPT.md › IMAGERY): logo + "Best & Affordable Dental Clinic in Pallikaranai" +
 * "400+ Google reviews", brand palette. All text comes from site.ts.
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { clinic, seo } from "@/content/site";
import { OG_IMAGE } from "@/lib/seo";

export const dynamic = "force-static";

const INK = "#0B1220";
const PORCELAIN = "#F7FAFC";
const BLUE = "#2E7DBE";
const BLUE_700 = "#1D67A5";
const AQUA = "#5DB6E8";
const TEAL = "#00C2CB";
const LEAF = "#3C9C58";

/** Optional Montserrat (OFL) for brand-matched type; falls back to next/og's bundled font. */
async function loadFonts() {
  const dir = join(process.cwd(), "src/app/og-image.png/fonts");
  try {
    const [bold, semibold] = await Promise.all([
      readFile(join(dir, "Montserrat-Bold.ttf")),
      readFile(join(dir, "Montserrat-SemiBold.ttf")),
    ]);
    return [
      { name: "Montserrat", data: bold, weight: 700 as const, style: "normal" as const },
      { name: "Montserrat", data: semibold, weight: 600 as const, style: "normal" as const },
    ];
  } catch {
    return undefined;
  }
}

function Star() {
  return (
    <svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#FBBC04"
        d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"
      />
    </svg>
  );
}

export async function GET() {
  const [logo, fonts] = await Promise.all([
    readFile(join(process.cwd(), "public/brand/a2z-logo.svg")),
    loadFonts(),
  ]);
  const logoSrc = `data:image/svg+xml;base64,${logo.toString("base64")}`;
  // Satori crashes on `fontFamily: undefined`, so only set it when Montserrat is loaded.
  const fontStyle = fonts ? { fontFamily: "Montserrat" } : {};

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        background: PORCELAIN,
        color: INK,
        ...fontStyle,
        // Aurora: soft brand-blue / aqua / teal glow orbs on porcelain.
        backgroundImage: [
          `radial-gradient(circle at 92% 8%, ${AQUA}55 0%, transparent 42%)`,
          `radial-gradient(circle at 78% 100%, ${TEAL}40 0%, transparent 45%)`,
          `radial-gradient(circle at 0% 100%, ${BLUE}26 0%, transparent 40%)`,
        ].join(", "),
      }}
    >
      {/* Brand gradient rail */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: 14,
          display: "flex",
          backgroundImage: `linear-gradient(90deg, ${BLUE} 0%, ${AQUA} 50%, ${TEAL} 100%)`,
        }}
      />

      {/* Logo card */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 420,
          height: "100%",
          paddingLeft: 40,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 360,
            height: 400,
            borderRadius: 48,
            background: "rgba(255,255,255,0.85)",
            border: "1px solid rgba(46,125,190,0.18)",
            boxShadow: "0 30px 60px -20px rgba(11,18,32,0.25)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- Satori renders plain <img> */}
          <img src={logoSrc} width={280} height={287} alt="" />
        </div>
      </div>

      {/* Copy */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          flex: 1,
          paddingRight: 72,
          paddingLeft: 32,
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 26,
            fontWeight: 600,
            letterSpacing: 4,
            textTransform: "uppercase",
            color: BLUE_700,
          }}
        >
          {clinic.name}
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 18,
            fontSize: 64,
            fontWeight: 700,
            lineHeight: 1.08,
            letterSpacing: -1,
          }}
        >
          {seo.ogHeadline}
        </div>

        <div style={{ display: "flex", marginTop: 40 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              padding: "16px 28px",
              borderRadius: 999,
              background: "#FFFFFF",
              border: "1px solid rgba(46,125,190,0.22)",
              boxShadow: "0 12px 30px -12px rgba(46,125,190,0.45)",
              fontSize: 32,
              fontWeight: 700,
            }}
          >
            <Star />
            {seo.ogSubline}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            marginTop: 40,
            fontSize: 26,
            fontWeight: 600,
            color: "#3A3A3A",
          }}
        >
          <div
            style={{
              display: "flex",
              width: 12,
              height: 12,
              borderRadius: 999,
              background: LEAF,
              marginRight: 14,
            }}
          />
          {clinic.tagline}
        </div>
      </div>
    </div>,
    { width: OG_IMAGE.width, height: OG_IMAGE.height, fonts },
  );
}
