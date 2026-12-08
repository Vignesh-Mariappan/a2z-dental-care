/** PWA manifest → /manifest.webmanifest (linked automatically by Next). Owner: seo-qa. */
import type { MetadataRoute } from "next";
import { clinic, seo } from "@/content/site";
import { ICONS } from "@/lib/seo";

// Static export: metadata route handlers must be explicitly static.
export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: clinic.name,
    short_name: "A2Z Dental",
    description: seo.description,
    lang: seo.htmlLang,
    dir: "ltr",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#F7FAFC",
    theme_color: seo.themeColor,
    categories: ["health", "medical"],
    icons: [
      { src: ICONS.svg, sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: ICONS.pwa192, sizes: "192x192", type: "image/png", purpose: "any" },
      { src: ICONS.pwa512, sizes: "512x512", type: "image/png", purpose: "any" },
      { src: ICONS.maskable512, sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
