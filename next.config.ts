import type { NextConfig } from "next";

// Static export only: no server runs in production (docs/SPEC.md, section 3).
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
