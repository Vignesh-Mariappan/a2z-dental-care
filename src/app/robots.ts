/** STUB (owner: seo-qa). Static-export compatible robots.txt. */
import type { MetadataRoute } from "next";
import { clinic } from "@/content/site";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${clinic.url}/sitemap.xml`,
  };
}
