/**
 * Generate PWA icons from the brand logo.
 *
 * Usage: node scripts/generate-pwa-icons.mjs
 *
 * sharp is available through Next.js' dependency tree. Output is committed to
 * the repository, so this script only needs to be re-run when the logo changes.
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SOURCE = path.resolve("public/images/logo-ahe.png");
const OUT_DIR = path.resolve("public/icons");

const BRAND_BLUE = { r: 37, g: 99, b: 235, alpha: 1 };
const WHITE = { r: 255, g: 255, b: 255, alpha: 1 };
const TRANSPARENT = { r: 0, g: 0, b: 0, alpha: 0 };

/**
 * @param {number} size
 * @param {string} filename
 * @param {{ background: sharp.RGBA, padding: number }} options
 */
async function buildIcon(size, filename, { background, padding }) {
  const inner = Math.round(size * (1 - padding * 2));
  const logo = await sharp(SOURCE)
    .resize({ width: inner, height: inner, fit: "inside" })
    .png()
    .toBuffer();

  await sharp({
    create: { width: size, height: size, channels: 4, background },
  })
    .composite([{ input: logo, gravity: "center" }])
    .png()
    .toFile(path.join(OUT_DIR, filename));

  console.log(`generated public/icons/${filename} (${size}x${size})`);
}

await mkdir(OUT_DIR, { recursive: true });

// "any" icons: transparent canvas, logo centered with a little breathing room.
await buildIcon(192, "icon-192x192.png", {
  background: TRANSPARENT,
  padding: 0.1,
});
await buildIcon(512, "icon-512x512.png", {
  background: TRANSPARENT,
  padding: 0.1,
});

// Maskable icon: opaque background and logo inside the 80% safe-zone circle.
await buildIcon(512, "maskable-512x512.png", {
  background: WHITE,
  padding: 0.22,
});

// iOS home-screen icon: must be opaque (iOS adds its own rounded mask).
await buildIcon(180, "apple-touch-icon.png", {
  background: WHITE,
  padding: 0.12,
});

// Optional monochrome-ish shortcut icon on the brand color.
await buildIcon(96, "badge-96x96.png", {
  background: BRAND_BLUE,
  padding: 0.2,
});
