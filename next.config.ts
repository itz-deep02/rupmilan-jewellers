import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Photos are served straight from /public. Vercel's on-the-fly image resizing
  // has a monthly limit on the free plan; when it ran out (29-Dec-2026) every
  // product photo on the site went blank with a 402 error.
  images: { unoptimized: true },
  async redirects() {
    return [
      // Anyone opening the free Vercel address lands on the real domain
      {
        source: "/:path*",
        has: [{ type: "host", value: "rupmilan-jewellers.vercel.app" }],
        destination: "https://www.rupmilanjewellers.com/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
