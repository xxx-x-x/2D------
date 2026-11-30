import { createFrame, createFx, hex } from "../../../pixelfx/src/core/index.js";
import { pathToFileURL } from "node:url";
const mod = await import(pathToFileURL(process.cwd() + "/src/variants/v-b.js").href);
const [w, h] = mod.meta.size; const [ax, ay] = mod.meta.origin;
const f = createFrame(w, h);
createFx(mod, { x: ax, y: ay }).draw(f);
const on = (x, y) => (f.color[y * w + x] >>> 24) > 0;
const holes = [];
for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
  if (on(x, y)) continue;
  let L = false, R = false, U = false, D = false;
  for (let k = 1; k < 60; k++) { if (x - k < 0) break; if (on(x - k, y)) { L = true; break; } }
  for (let k = 1; k < 60; k++) { if (x + k >= w) break; if (on(x + k, y)) { R = true; break; } }
  for (let k = 1; k < 60; k++) { if (y - k < 0) break; if (on(x, y - k)) { U = true; break; } }
  for (let k = 1; k < 60; k++) { if (y + k >= h) break; if (on(x, y + k)) { D = true; break; } }
  if (L && R && U && D) holes.push([x - ax, y - ay]);
}
console.log("enclosed holes:", holes.length, JSON.stringify(holes.slice(0, 40)));
const names = {}; for (const [k, v] of Object.entries(mod.palette)) names[hex(v) >>> 0] = k;
const abbr = { ink:"a", skinDeep:"b", skinShade:"c", skin:"d", skinLight:"e", blush:"f", hairDeep:"g", hairShade:"h", hairMid:"i", hair:"j", hairLight:"k", redDeep:"p", redShade:"q", red:"r", goldDeep:"t", goldShade:"u", gold:"v", goldLight:"w", steelDeep:"x", steelShade:"y", steel:"z", steelLight:"A", white:"B", leatherDeep:"C", leather:"D", leatherLight:"E", coatDeep:"F", coatShade:"G", coatMid:"H", coat:"I", coatLight:"J", coatHi:"K" };
const get = (lx, ly) => { const sx = ax + lx, sy = ay + ly; if (sx < 0 || sy < 0 || sx >= w || sy >= h) return " "; const c = f.color[sy * w + sx]; if (!(c >>> 24)) return "."; const n = names[c >>> 0]; return n ? (abbr[n] || "?") : "?"; };
const a = process.argv.slice(2).map(Number);
const [x0, y0, x1, y1] = a.length >= 4 ? a : [-40, -128, 26, 0];
let head = "     |"; for (let x = x0; x <= x1; x++) head += (String(x).padStart(3) + " "); console.log(head);
for (let y = y0; y <= y1; y++) { let row = String(y).padStart(5) + "|"; for (let x = x0; x <= x1; x++) row += " " + get(x, y) + " "; console.log(row); }
