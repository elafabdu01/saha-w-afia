import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  serverExternalPackages: ["@prisma/client"],
  reactStrictMode: false,
  // Dev server is reached through *.space-z.ai preview domains; without this
  // Next.js warns on every cross-origin /_next/* request (the "1 issue" badge).
  allowedDevOrigins: ["*.space-z.ai"],
};

export default nextConfig;
