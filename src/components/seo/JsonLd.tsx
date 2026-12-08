/**
 * STUB (owner: seo-qa). Renders every JSON-LD block from buildJsonLd() as
 * <script type="application/ld+json"> (escaped per Next.js JSON-LD guide).
 */
import { buildJsonLd } from "@/lib/seo";

export function JsonLd() {
  return (
    <>
      {buildJsonLd().map((data, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
        />
      ))}
    </>
  );
}

export default JsonLd;
