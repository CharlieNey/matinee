// Measures every poster file in public/posters and writes src/lib/posterArt.json:
// pixel size, and the average colour along each edge (plus how busy that edge
// is). The poster comparison options use it to size frames to the art's own
// shape and to paint the ground around a whole image in the colour of its edge.
//
// Run: node scripts/poster-art.mjs
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const posters = JSON.parse(
  await readFile(path.join(root, "src/lib/posters.json"), "utf8"),
);

const hex = (rgb) =>
  "#" + rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");

/** Mean colour and mean channel spread of one strip of the image. */
async function strip(file, region) {
  // stats() reads the input, not the pipeline, so crop to a buffer first.
  const cropped = await sharp(file)
    .extract(region)
    .removeAlpha()
    .toBuffer();
  const { channels } = await sharp(cropped).stats();
  return {
    color: hex(channels.slice(0, 3).map((c) => c.mean)),
    // 0 = a flat edge (a band of its colour will look seamless);
    // 40+ = a busy photo edge (a flat band will show a seam).
    spread: Math.round(
      channels.slice(0, 3).reduce((sum, c) => sum + c.stdev, 0) / 3,
    ),
  };
}

const out = {};
for (const [slug, src] of Object.entries(posters)) {
  const file = path.join(root, "public", src);
  const { width: w, height: h } = await sharp(file).metadata();
  const band = (n) => Math.max(2, Math.round(n * 0.03));
  const [top, bottom, left, right] = await Promise.all([
    strip(file, { left: 0, top: 0, width: w, height: band(h) }),
    strip(file, { left: 0, top: h - band(h), width: w, height: band(h) }),
    strip(file, { left: 0, top: 0, width: band(w), height: h }),
    strip(file, { left: w - band(w), top: 0, width: band(w), height: h }),
  ]);
  out[slug] = { w, h, top, bottom, left, right };
}

await writeFile(
  path.join(root, "src/lib/posterArt.json"),
  JSON.stringify(out, null, 2) + "\n",
);
console.log(`Measured ${Object.keys(out).length} posters.`);
