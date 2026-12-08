/**
 * Renders the home page JSON-LD (one @graph from buildJsonLd()) as
 * <script type="application/ld+json">, `<` escaped per the Next.js JSON-LD guide.
 * Server Component: ships zero client JS. Owner: seo-qa.
 */
import { buildJsonLd, serializeJsonLd } from "@/lib/seo";

export function JsonLd() {
  return (
    <>
      {buildJsonLd().map((data, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
        />
      ))}
    </>
  );
}

export default JsonLd;
