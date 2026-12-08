import type { NextConfig } from "next";

// Fully static export: no server, no Image Optimization API.
// cacheComponents / partialPrefetching are unsupported with `output: 'export'`.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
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
