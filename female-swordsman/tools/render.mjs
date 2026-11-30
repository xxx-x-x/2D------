// Render a character module to PNGs: 1x (transparent), 4x, 4x on grey, and a 720p in-game mock.
//   node tools/render.mjs [--src src/character.js] [--out out] [--name character] [--grid] [--no-mock]
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve, basename } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createFrame, createFx, composite, hex } from "../../pixelfx/src/core/index.js";
import { encodePNG } from "../../pixelfx/tools/lib/png.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const argv = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = argv.findIndex((a) => a === "--" + name || a.startsWith("--" + name + "="));
  if (i < 0) return fallback;
  const a = argv[i];
  if (a.includes("=")) return a.slice(a.indexOf("=") + 1);
  const next = argv[i + 1];
  return next && !next.startsWith("--") ? next : fallback;
};
const flag = (name) => argv.includes("--" + name);

const srcPath = resolve(root, arg("src", "src/character.js"));
const outDir = resolve(root, arg("out", "out"));
const name = arg("name", basename(srcPath, ".js"));
mkdirSync(outDir, { recursive: true });

const mod = await import(pathToFileURL(srcPath).href);
const [w, h] = mod.meta.size;
const [ax, ay] = mod.meta.origin;

function renderFrame() {
  const frame = createFrame(w, h);
  createFx(mod, { x: ax, y: ay }).draw(frame);
  return frame;
}
const frame = renderFrame();
const rgba = new Uint8ClampedArray(w * h * 4);
composite(frame, rgba, null);

function save(file, scale, bg, grid) {
  const W = w * scale, H = h * scale;
  const out = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const si = (Math.floor(y / scale) * w + Math.floor(x / scale)) * 4;
      const r = rgba[si], g = rgba[si + 1], b = rgba[si + 2], a = rgba[si + 3];
      const di = (y * W + x) * 4;
      if (bg === null) {
        out[di] = r; out[di + 1] = g; out[di + 2] = b; out[di + 3] = a;
      } else {
        const k = a / 255;
        out[di] = r * k + ((bg >> 16) & 255) * (1 - k);
        out[di + 1] = g * k + ((bg >> 8) & 255) * (1 - k);
        out[di + 2] = b * k + (bg & 255) * (1 - k);
        out[di + 3] = 255;
      }
      if (grid && (x % (8 * scale) === 0 || y % (8 * scale) === 0)) {
        out[di] = Math.min(255, out[di] * 0.55 + 90);
        out[di + 1] = Math.min(255, out[di + 1] * 0.55 + 60);
        out[di + 2] = Math.min(255, out[di + 2] * 0.55 + 90);
        out[di + 3] = 255;
      }
    }
  }
  writeFileSync(resolve(outDir, file), encodePNG(W, H, out));
}

save(name + ".png", 1, null, false);
save(name + "-4x.png", 4, null, false);
save(name + "-preview.png", 4, 0xaaaaaa, false);
save(name + "-dark.png", 4, 0x22232a, false);
if (flag("grid")) save(name + "-grid.png", 4, 0x9a9aa4, true);

// stats
let count = 0;
const colors = new Set();
const bounds = { left: w, top: h, right: -1, bottom: -1 };
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
  const c = frame.color[y * w + x];
  if (!(c >>> 24)) continue;
  colors.add(c);
  count++;
  if (x < bounds.left) bounds.left = x;
  if (x > bounds.right) bounds.right = x;
  if (y < bounds.top) bounds.top = y;
  if (y > bounds.bottom) bounds.bottom = y;
}
const height = bounds.bottom - bounds.top + 1;
const width = bounds.right - bounds.left + 1;

// determinism
const again = renderFrame();
const deterministic = frame.color.every((v, i) => v === again.color[i]);
// bounds outside canvas
const margin = 16;
const padded = createFrame(w + margin * 2, h + margin * 2, -margin, -margin);
createFx(mod, { x: ax, y: ay }).draw(padded);
const paddedCount = padded.color.reduce((s, v) => s + Number((v >>> 24) > 0), 0);

// 720p in-game mock
if (!flag("no-mock")) {
  const W = 1280, H = 720;
  const out = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++) {
    const t = y / (H - 1);
    const r = Math.round(26 + 10 * (1 - t)), g = Math.round(34 + 12 * (1 - t)), b = Math.round(46 + 18 * (1 - t));
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      const vig = 1 - 0.35 * Math.hypot((x - W / 2) / (W / 2), (y - H / 2) / (H / 2));
      out[i] = r * vig; out[i + 1] = g * vig; out[i + 2] = b * vig; out[i + 3] = 255;
    }
  }
  const floorY = 700;
  for (let y = floorY; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;
    out[i] = 18; out[i + 1] = 22; out[i + 2] = 30;
  }
  // character, 1x, feet on the floor line
  const px = Math.round(W / 2 - ax), py = Math.round(floorY - ay);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const si = (y * w + x) * 4;
    const a = rgba[si + 3] / 255;
    if (!a) continue;
    const dx = x + px, dy = y + py;
    if (dx < 0 || dy < 0 || dx >= W || dy >= H) continue;
    const di = (dy * W + dx) * 4;
    out[di] = rgba[si] * a + out[di] * (1 - a);
    out[di + 1] = rgba[si + 1] * a + out[di + 1] * (1 - a);
    out[di + 2] = rgba[si + 2] * a + out[di + 2] * (1 - a);
  }
  writeFileSync(resolve(outDir, name + "-720p.png"), encodePNG(W, H, out));
}

const stats = {
  src: srcPath, out: outDir, name,
  canvas: [w, h], origin: [ax, ay],
  pixelHeight: height, pixelWidth: width,
  bounds: { left: bounds.left, top: bounds.top, right: bounds.right, bottom: bounds.bottom },
  opaquePixels: count, colors: colors.size,
  deterministic, overflowsCanvas: paddedCount !== count,
  touchesEdge: bounds.left <= 0 || bounds.top <= 0 || bounds.right >= w - 1 || bounds.bottom >= h - 1,
};
console.log(JSON.stringify(stats, null, 2));
