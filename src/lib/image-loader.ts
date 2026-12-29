// Tells next/image where to find the light WebP copies made by
// scripts/generate-optimized-images.mjs (public/opt/<width>/images/...).
// Anything outside /images (the logo, for example) is served as it is.

// Keep in step with WIDTHS in scripts/generate-optimized-images.mjs
const WIDTHS = [320, 640, 1080, 1600];

export default function imageLoader({ src, width }: { src: string; width: number }): string {
  if (!src.startsWith("/images/")) return src;
  const bucket = WIDTHS.find((w) => w >= width) ?? WIDTHS[WIDTHS.length - 1];
  return `/opt/${bucket}${src.replace(/\.(jpe?g|png|webp)$/i, "")}.webp`;
}
