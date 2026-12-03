// Draws the site icon — pixel letters on a navy rounded square — and writes
// public/favicon.svg, public/favicon.ico (16 + 32 px) and public/apple-touch-icon.png.
//
// Usage: node scripts/make-favicon.mjs
import sharp from "sharp";
import { writeFileSync } from "node:fs";

const INK = "#1e3a5f";
const PAPER = "#fdfcf9";

// 16×16 cell grid. "#" = letter pixel. Lowercase "im" in a 1-cell pixel stroke.
const GLYPHS = [
  "................",
  "................",
  "................",
  "................",
  "....#...........",
  "................",
  "....#.######....",
  "....#.#..#..#...",
  "....#.#..#..#...",
  "....#.#..#..#...",
  "....#.#..#..#...",
  "....#.#..#..#...",
  "................",
  "................",
  "................",
  "................",
];

let letters = "";
GLYPHS.forEach((row, y) => {
  [...row].forEach((cell, x) => {
    if (cell === "#") letters += `M${x} ${y}h1v1h-1z`;
  });
});

const svg = rounded =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">` +
  `<rect width="16" height="16" rx="${rounded ? 3.5 : 0}" fill="${INK}"/>` +
  `<path d="${letters}" fill="${PAPER}"/></svg>\n`;

writeFileSync("public/favicon.svg", svg(true));

const png = (size, rounded = true) =>
  sharp(Buffer.from(svg(rounded)), { density: 72 * (size / 16) * 4 })
    .resize(size, size, { kernel: "nearest" })
    .png()
    .toBuffer();

// Apple applies its own corner mask, so the touch icon is a full square.
await sharp(await png(180, false)).toFile("public/apple-touch-icon.png");

// ICO container with embedded PNG images (supported by every current browser).
const images = [await png(16), await png(32)];
const header = Buffer.alloc(6 + images.length * 16);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(images.length, 4);
let offset = header.length;
images.forEach((img, i) => {
  const size = i === 0 ? 16 : 32;
  const entry = 6 + i * 16;
  header.writeUInt8(size, entry);
  header.writeUInt8(size, entry + 1);
  header.writeUInt8(0, entry + 2);
  header.writeUInt8(0, entry + 3);
  header.writeUInt16LE(1, entry + 4);
  header.writeUInt16LE(32, entry + 6);
  header.writeUInt32LE(img.length, entry + 8);
  header.writeUInt32LE(offset, entry + 12);
  offset += img.length;
});
writeFileSync("public/favicon.ico", Buffer.concat([header, ...images]));
console.log(
  "wrote public/favicon.svg, public/favicon.ico, public/apple-touch-icon.png"
);
