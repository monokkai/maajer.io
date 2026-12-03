// Turns the Alicante marina photo (castle hill, catamaran, Egør on the pier)
// into a 1-bit pixel sketch: outlines from an edge filter plus ordered-dither
// shading in the dark areas. Writes an SVG mask (public/hero-dither.svg) that
// the page colors with the theme accent, so one file works in both themes.
//
// Usage: npm run hero [-- --width 200 --edge 0.16 --dark 0.35 --preview out.png]
import sharp from "sharp";
import { writeFileSync } from "node:fs";

const args = Object.fromEntries(
  process.argv
    .slice(2)
    .reduce(
      (acc, a, i, all) =>
        a.startsWith("--") ? [...acc, [a.slice(2), all[i + 1]]] : acc,
      []
    )
);

const SRC = "src/assets/blog/story.png";
const OUT = "public/hero-dither.svg";
const WIDTH = Number(args.width ?? 200);
const EDGE = Number(args.edge ?? 0.16); // edge strength that becomes an outline
const DARK = Number(args.dark ?? 0.35); // only areas darker than this get shading dots
const CROP = { left: 150, top: 520, width: 1158, height: 1080 };

const BAYER8 = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
];

const { data, info } = await sharp(SRC)
  .extract(CROP)
  .resize({ width: WIDTH })
  .grayscale()
  .normalise()
  .blur(0.6)
  .raw()
  .toBuffer({ resolveWithObject: true });

const { width: w, height: h } = info;
const L = (x, y) =>
  data[Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))] /
  255;

const ink = new Uint8Array(w * h);
for (let y = 0; y < h; y++) {
  for (let x = 0; x < w; x++) {
    // Sobel edge magnitude, normalised to roughly 0..1
    const gx =
      L(x + 1, y - 1) +
      2 * L(x + 1, y) +
      L(x + 1, y + 1) -
      (L(x - 1, y - 1) + 2 * L(x - 1, y) + L(x - 1, y + 1));
    const gy =
      L(x - 1, y + 1) +
      2 * L(x, y + 1) +
      L(x + 1, y + 1) -
      (L(x - 1, y - 1) + 2 * L(x, y - 1) + L(x + 1, y - 1));
    const edge = Math.hypot(gx, gy) / 4;
    const shade = Math.max(0, (DARK - L(x, y)) / DARK) * 0.85;
    const threshold = (BAYER8[y % 8][x % 8] + 0.5) / 64;
    // Dithered vignette: dots thin out toward the edges so the sketch floats on the page.
    const dx = (x - w / 2) / (w / 2);
    const dy = (y - h * 0.56) / (h * 0.62);
    const r = Math.hypot(dx, dy * 1.05);
    const fade = Math.min(1, Math.max(0, (1.1 - r) / 0.3));
    ink[y * w + x] =
      (edge > EDGE || threshold < shade) && threshold < fade ? 1 : 0;
  }
}

// One path; each horizontal run of ink pixels becomes a 1px-tall rectangle.
let d = "";
let dots = 0;
for (let y = 0; y < h; y++) {
  let x = 0;
  while (x < w) {
    if (!ink[y * w + x]) {
      x++;
      continue;
    }
    const start = x;
    while (x < w && ink[y * w + x]) x++;
    d += `M${start} ${y}h${x - start}v1h-${x - start}z`;
    dots += x - start;
  }
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges"><path d="${d}"/></svg>\n`;
writeFileSync(OUT, svg);
console.log(
  `${OUT}: ${w}×${h}, ${dots} dots, ${(svg.length / 1024).toFixed(1)} KB`
);

if (args.preview) {
  const px = Buffer.alloc(w * h);
  for (let i = 0; i < w * h; i++) px[i] = ink[i] ? 40 : 250;
  await sharp(px, { raw: { width: w, height: h, channels: 1 } })
    .resize({ width: w * 3, kernel: "nearest" })
    .png()
    .toFile(args.preview);
  console.log(`preview: ${args.preview}`);
}
