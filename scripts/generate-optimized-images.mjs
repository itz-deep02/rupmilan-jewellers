// Makes light WebP copies of every photo in public/images, in a few widths,
// into public/opt/<width>/... (not saved in git; refreshed on every dev/build run).
// The site loads these instead of the heavy originals: see src/lib/image-loader.ts.
// Why: Vercel's own on-the-fly resizing has a monthly limit on the free plan, and
// when it ran out (29-Dec-2026) every photo on the site went blank.
import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, readdir, stat } from "node:fs/promises";
import { cpus } from "node:os";
import path from "node:path";
import sharp from "sharp";

const SOURCE = "public/images";
const TARGET = "public/opt";
// Keep in step with WIDTHS in src/lib/image-loader.ts
const WIDTHS = [320, 640, 1080, 1600];
const PHOTO = /\.(jpe?g|png|webp)$/i;

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (PHOTO.test(entry.name)) yield full;
  }
}

// Finished copies are also kept in .next/cache (which Vercel carries from one
// build to the next), named by the photo's content. So a build only does real
// work for photos that are new or changed; the rest are plain file copies.
const CACHE = ".next/cache/opt-images";
const exists = (file) => stat(file).then(() => true, () => false);

const jobs = [];
for await (const source of walk(SOURCE)) jobs.push(source);

let made = 0;
let reused = 0;
async function handle(source) {
  const relative = path.relative(SOURCE, source).replace(PHOTO, ".webp");
  const hash = createHash("sha1").update(await readFile(source)).digest("hex");
  for (const width of WIDTHS) {
    const target = path.join(TARGET, String(width), "images", relative);
    const cached = path.join(CACHE, `${hash}-${width}.webp`);
    await mkdir(path.dirname(target), { recursive: true });
    if (!(await exists(cached))) {
      await sharp(source)
        .rotate()
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: 82, alphaQuality: 90 })
        .toFile(cached);
      made++;
    } else {
      reused++;
    }
    await copyFile(cached, target);
  }
}

await mkdir(CACHE, { recursive: true });
const workers = Array.from({ length: Math.max(2, Math.min(8, cpus().length)) }, async () => {
  while (jobs.length) await handle(jobs.pop());
});
await Promise.all(workers);
console.log(`optimized-images: ${made} made, ${reused} reused from cache`);
