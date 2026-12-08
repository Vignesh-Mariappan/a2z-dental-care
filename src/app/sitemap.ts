/** Static-export compatible sitemap → /sitemap.xml. Owner: seo-qa. */
import type { MetadataRoute } from "next";
import { SITE_URL, absoluteUrl, OG_IMAGE } from "@/lib/seo";

export const dynamic = "force-static";

/**
 * One-page site. URLs end in "/" to match `trailingSlash: true` (and the canonical link).
 * No `lastModified`: a build timestamp would claim changes that did not happen.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL,
      changeFrequency: "monthly",
      priority: 1,
      images: [absoluteUrl(OG_IMAGE.path)],
    },
  ];
}
