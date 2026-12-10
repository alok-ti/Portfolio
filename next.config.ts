import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Allow the sandbox live-preview proxy host in dev mode.
  allowedDevOrigins: ["*.e2b.app"],
};

export default nextConfig;
