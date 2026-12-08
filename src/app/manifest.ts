/** STUB (owner: seo-qa). PWA manifest → /manifest.webmanifest. */
import type { MetadataRoute } from "next";
import { clinic, seo } from "@/content/site";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: clinic.name,
    short_name: "A2Z Dental",
    start_url: "/",
    display: "standalone",
    background_color: "#F7FAFC",
    theme_color: seo.themeColor,
    icons: [],
  };
}
