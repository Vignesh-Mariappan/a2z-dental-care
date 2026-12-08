import type { NextConfig } from "next";
import { flags } from "./src/lib/flags";

// Fully static export: no server, no Image Optimization API.
// cacheComponents / partialPrefetching are unsupported with `output: 'export'`.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
  compiler: {
    // Inline feature flags at build time so a disabled feature's client code is stripped from
    // the bundle (Next bundles every client component reachable from the server graph, even
    // when it isn't rendered). Gate imports with `process.env.A2Z_FLAG_X === "true" ? await
    // import(...) : null`; the source of truth stays src/lib/flags.ts.
    define: {
      "process.env.A2Z_FLAG_GALLERY": String(flags.gallery),
      "process.env.A2Z_FLAG_BEFORE_AFTER": String(flags.beforeAfter),
    },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
