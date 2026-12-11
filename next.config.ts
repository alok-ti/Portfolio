import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

const sharedConfig: NextConfig = {
  reactStrictMode: true,
  // Allow the sandbox live-preview proxy host in dev mode.
  allowedDevOrigins: ["*.e2b.app"],
  // Static export — GitHub Pages serves the exported `out/` directory.
  output: "export",
  // Project pages live at https://<user>.github.io/Portfolio — asset and
  // link prefixes come from the deploy environment ("" locally).
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
  // `next/image` optimization needs a server; export requires unoptimized.
  images: { unoptimized: true },
};

const devConfig: NextConfig = {
  ...sharedConfig,
  async headers() {
    return [
      {
        // Dev chunk URLs are NOT content-addressed (same URL, new content
        // after edits), so any intermediate cache that treats
        // /_next/static as immutable will pin stale JavaScript and cause
        // hydration mismatches. Forbid caching in development.
        source: "/_next/static/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, max-age=0, must-revalidate",
          },
          { key: "Pragma", value: "no-cache" },
        ],
      },
    ];
  },
};

const nextConfig = (phase: string): NextConfig => {
  if (phase === PHASE_DEVELOPMENT_SERVER) {
    return devConfig;
  }
  return sharedConfig;
};

export default nextConfig;
