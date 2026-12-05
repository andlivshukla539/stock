import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: {
    // Reuse the client router cache for a short window instead of refetching
    // every server component on each click.
    staleTimes: {
      dynamic: 30,
      static: 180,
    },
  },
  // Keep heavy Node-only packages out of the bundling step (faster dev/build).
  serverExternalPackages: ["mongoose", "nodemailer"],
};

export default nextConfig;
