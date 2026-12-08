/** STUB (owner: seo-qa). 1200×630 OG image: logo + headline + "400+ Google reviews". */
import { ImageResponse } from "next/og";
import { seo } from "@/content/site";

export const dynamic = "force-static";
export const alt = seo.ogImageAlt;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: 80,
        background: "#F7FAFC",
        color: "#0B1220",
        fontSize: 64,
        fontWeight: 700,
      }}
    >
      <div>{seo.ogHeadline}</div>
      <div style={{ fontSize: 36, color: "#1D67A5", marginTop: 24 }}>{seo.ogSubline}</div>
    </div>,
    size,
  );
}
