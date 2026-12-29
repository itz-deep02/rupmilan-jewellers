import type { NextConfig } from "next";

const nextConfig: NextConfig = {
// Photos come from light copies made at build time (public/opt), not from
  // Vercel's on-the-fly resizing: that has a monthly limit on the free plan, and
  // when it ran out (29-Dec-2026) every photo on the site went blank (402 error).
  images: { loader: "custom", loaderFile: "./src/lib/image-loader.ts" },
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
