import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

const sharedConfig: NextConfig = {
  reactStrictMode: true,
  // Allow the sandbox live-preview proxy host in dev mode.
  allowedDevOrigins: ["*.e2b.app"],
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
