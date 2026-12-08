/**
 * STUB (owner: seo-qa). Metadata + JSON-LD builders (PROMPT.md › SEO).
 * layout.tsx does `export const metadata = siteMetadata` and `export const viewport = siteViewport`.
 * JSON-LD: Dentist, Person (per doctor), WebSite, BreadcrumbList, FAQPage. NO AggregateRating/Review.
 */
import type { Metadata, Viewport } from "next";
import { clinic, seo } from "@/content/site";

export const siteMetadata: Metadata = {
  metadataBase: new URL(clinic.url),
  title: { default: seo.title, template: seo.titleTemplate },
  description: seo.description,
};

export const siteViewport: Viewport = {
  themeColor: seo.themeColor,
  width: "device-width",
  initialScale: 1,
};

/** STUB: returns every JSON-LD object for the home page. */
export function buildJsonLd(): Record<string, unknown>[] {
  return [];
}
