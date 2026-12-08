/** STUB (owner: seo-qa). Static-export compatible sitemap. */
import type { MetadataRoute } from "next";
import { clinic } from "@/content/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${clinic.url}/`, changeFrequency: "monthly", priority: 1 }];
}
