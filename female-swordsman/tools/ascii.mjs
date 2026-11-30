// Text preview of a character render, so the art can be judged without an image-capable model.
//   node tools/ascii.mjs [--src src/character.js] [--k 2] [--zoom lx0,ly0,lx1,ly1]
//                        [--runs] [--sil] [--full] [--bands]
// Coordinates printed are LOCAL (feet at 0,0, up is negative), matching the SPEC.
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createFrame, createFx, toHex } from "../../pixelfx/src/core/index.js";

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
const mod = await import(pathToFileURL(srcPath).href);
const [w, h] = mod.meta.size;
const [ax, ay] = mod.meta.origin;
const frame = createFrame(w, h);
createFx(mod, { x: ax, y: ay }).draw(frame);

const SYMS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const pal = mod.palette || {};
const hexToSym = new Map();
const legend = [];
let si = 0;
for (const [name, value] of Object.entries(pal)) {
  const key = String(value).toLowerCase();
  if (hexToSym.has(key)) continue;
  const sym = SYMS[si++];
  hexToSym.set(key, sym);
  legend.push(sym + "=" + name);
}
const unknown = new Map();
const symOf = (c) => {
  const key = toHex(c).toLowerCase();
  if (hexToSym.has(key)) return hexToSym.get(key);
  if (!unknown.has(key)) { const sym = SYMS[si++ % SYMS.length]; unknown.set(key, sym); legend.push(sym + "=??" + key); }
  return unknown.get(key);
};
const at = (lx, ly) => {
  const x = lx + ax, y = ly + ay;
  if (x < 0 || y < 0 || x >= w || y >= h) return 0;
  return frame.color[y * w + x];
};

// bounds in local space
let L = 1e9, R = -1e9, T = 1e9, B = -1e9;
for (let ly = -ay; ly < h - ay; ly++) for (let lx = -ax; lx < w - ax; lx++) if (at(lx, ly) >>> 24) {
  if (lx < L) L = lx; if (lx > R) R = lx; if (ly < T) T = ly; if (ly > B) B = ly;
}
console.log("src " + srcPath);
console.log("legend  " + legend.join("  "));
console.log("bounds local x " + L + ".." + R + "  y " + T + ".." + B + "   height " + (B - T + 1) + "  width " + (R - L + 1));
console.log("");

if (flag("runs")) {
  console.log("per-row runs (local y | left..right width | color runs)");
  for (let ly = T; ly <= B; ly++) {
    let l = null, r = null, runs = [];
    for (let lx = L; lx <= R; lx++) {
      const c = at(lx, ly);
      if (!(c >>> 24)) continue;
      if (l === null) l = lx;
      r = lx;
      const s = symOf(c);
      const last = runs[runs.length - 1];
      if (last && last.s === s) last.n++;
      else runs.push({ s, n: 1 });
    }
    if (l === null) continue;
    console.log(String(ly).padStart(5) + " | " + String(l).padStart(4) + ".." + String(r).padStart(4) + "  w" + String(r - l + 1).padStart(3) + " | " + runs.map((q) => q.s + q.n).join(" "));
  }
  process.exit(0);
}

if (flag("bands")) {
  console.log("width every 4 rows (local y): left, right, width, and leftmost/rightmost symbol");
  for (let ly = T; ly <= B; ly += 4) {
    let l = null, r = null;
    for (let lx = L; lx <= R; lx++) { const c = at(lx, ly); if (c >>> 24) { if (l === null) l = lx; r = lx; } }
    if (l === null) continue;
    const mid = ((l + r) / 2) | 0;
    console.log(String(ly).padStart(5) + "  " + String(l).padStart(4) + ".." + String(r).padStart(4) + "  w" + String(r - l + 1).padStart(3) + "  " + symOf(at(l, ly)) + " ... " + symOf(at(mid, ly)) + " ... " + symOf(at(r, ly)));
  }
  process.exit(0);
}

let x0 = L, y0 = T, x1 = R, y1 = B;
if (!flag("full")) { /* already cropped */ }
const z = arg("zoom", null);
if (z) { const [a, b, c, d] = z.split(",").map(Number); x0 = a; y0 = b; x1 = c; y1 = d; }
const k = Number(arg("k", "1"));

// ruler in local coordinates: tens digit every 10, '+' every 10 offset 5
let r1 = " " .repeat(9), r2 = " ".repeat(9);
for (let lx = x0; lx <= x1; lx++) {
  const tens = Math.floor(Math.abs(lx) / 10) % 10;
  const cell = String(lx).padStart(4);
  r1 += cell + (lx === x1 ? "" : " ");
}
console.log(r1);
const rows = [];
for (let ly = y0; ly <= y1; ly++) {
  let row = String(ly).padStart(4) + " :";
  for (let lx = x0; lx <= x1; lx++) {
    const c = at(lx, ly);
    const ch = c >>> 24 ? symOf(c) : ".";
    row += (k > 1 ? ch.repeat(k) : ch) + (k > 1 ? "" : "");
  }
  rows.push(row);
  if (k > 1) for (let j = 1; j < k; j++) rows.push(" ".repeat(6) + ":" + row.slice(7));
}
console.log(rows.join("\n"));
