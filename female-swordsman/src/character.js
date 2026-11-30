// Female swordsman, 128 px tall. Katana in her right hand (screen left), chin up, chest out.
// Local space: feet at (0, 0), up is negative y. Proportions: sole 0, knee -37, hip -72,
// waist -81, bust -89, shoulders -101, chin -109, head top -127.
import { hex } from "../../pixelfx/src/core/index.js";

export const palette = {
  ink: "#1a1520",
  skinDeep: "#a9614f", skinShade: "#c97f63", skin: "#e8a884", skinLight: "#f8cdab", blush: "#e0857d",
  hairDeep: "#191624", hairShade: "#262a45", hairMid: "#3b4468", hair: "#5b6b96", hairLight: "#93a6d0",
  clothDeep: "#1b1a24", clothShade: "#2a2836", clothMid: "#3d3a4d", clothLight: "#57526b",
  redDeep: "#4e1a26", redShade: "#7c2534", red: "#b23a44", redLight: "#dd6a68",
  goldDeep: "#5c3f1c", goldShade: "#94682a", gold: "#c99a44", goldLight: "#f0d489",
  steelDeep: "#3c414f", steelShade: "#6b7387", steel: "#a8b2c4", steelLight: "#e2eaf5", white: "#ffffff",
  leatherDeep: "#2a1d18", leather: "#4a3229", leatherLight: "#6d4b3a",
};
const C = Object.fromEntries(Object.entries(palette).map(([k, v]) => [k, hex(v)]));

export const meta = {
  name: "Female Swordsman",
  size: [144, 168],
  origin: [80, 156],
  duration: 1, loop: true, fps: 1,
  tags: ["character", "portrait", "swordswoman", "heroine"],
  bg: "dark",
  desc: "128 px swordswoman: katana in her right hand, chin lifted, chest out, crimson and gold.",
};

// ---------------------------------------------------------------- geometry
const OFF = 512;
const K = (x, y) => (y + OFF) * 4096 + (x + OFF);
const KX = (k) => (k % 4096) - OFF;
const KY = (k) => Math.floor(k / 4096) - OFF;

function rasterize(pts) {
  const set = new Set();
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of pts) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const n = pts.length;
  for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
    for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
      let ins = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins;
      }
      if (ins) set.add(K(x, y));
    }
  return set;
}

// (y, half-width) rows closed into a body outline around x = cx
function profile(rows, cx = 0) {
  const left = [], right = [];
  for (const [y, hw] of rows) { left.push([cx - hw, y]); right.push([cx + hw, y]); }
  return [...left, ...right.reverse()];
}

// a tapered tube along a spine: [[x, y, halfWidth], ...]
function spine(pts) {
  const left = [], right = [];
  for (let i = 0; i < pts.length; i++) {
    const [x, y, hw] = pts[i];
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    const nx = -dy / L, ny = dx / L;
    left.push([x + nx * hw, y + ny * hw]);
    right.push([x - nx * hw, y - ny * hw]);
  }
  return [...left, ...right.reverse()];
}

export function draw(p) {
  const INK = C.ink;
  const px = (c, x, y) => p.px(x, y, C[c]);
  const line = (c, pts) => p.polyline(pts, C[c]);
  const rect = (c, x, y, w, h) => p.rect(x, y, w, h, C[c]);
  const poly = (c, pts) => p.poly(pts, C[c]);

  // fill a shape, rim-lit from the upper left, with a 1 px ink outline outside it
  function form(pts, base, lightColor, shadeColor, deepColor, opt = {}) {
    const set = rasterize(pts);
    const has = (x, y) => set.has(K(x, y));
    for (const key of set) {
      const y = KY(key), x = KX(key);
      const openR = !has(x + 1, y), openB = !has(x, y + 1), openL = !has(x - 1, y), openT = !has(x, y - 1);
      let c = C[base];
      if (openR || openB) c = C[shadeColor];
      if (openR && openB) c = C[deepColor];
      if (openT || openL) c = C[lightColor];
      p.px(x, y, c);
    }
    if (opt.outline !== false) {
      for (const key of set) {
        const y = KY(key), x = KX(key);
        if (!has(x + 1, y)) p.px(x + 1, y, INK);
        if (!has(x - 1, y)) p.px(x - 1, y, INK);
        if (!has(x, y + 1)) p.px(x, y + 1, INK);
        if (!has(x, y - 1)) p.px(x, y - 1, INK);
      }
    }
    return set;
  }
  const bar = (c, a, b, wa, wb, outline = true) => {
    const pts = spine([[a[0], a[1], wa / 2], [b[0], b[1], wb / 2]]);
    p.poly(pts, C[c]);
    if (outline) p.polyline([...pts, pts[0]], INK);
  };

  // ============================================================ behind: back hair, ponytail, sash
  form(
    [[-12, -124], [-9, -126], [-2, -126], [5, -126], [11, -123], [13, -117], [13, -110], [12, -103],
     [10, -98], [7, -94], [3, -92], [-1, -93], [-6, -96], [-9, -101], [-11, -108], [-12, -116]],
    "hairShade", "hairMid", "hairDeep", "hairDeep",
  );
  form(spine([[8, -120, 4.0], [14, -117, 4.6], [19, -112, 4.0], [22, -106, 3.0], [22, -100, 1.6]]),
    "hairShade", "hairMid", "hairDeep", "hairDeep");
  line("hair", [[11, -119], [16, -116], [20, -111], [22, -105]]);
  line("hairMid", [[13, -118], [18, -114], [21, -108]]);
  line("hairDeep", [[18, -112], [21, -106], [21, -101]]);

  // coat tail flicking out behind her hip, away from the katana
  form(spine([[9, -77, 3.2], [17, -73, 4], [24, -67, 3.4], [30, -61, 2.2], [33, -56, 1]]),
    "clothShade", "clothMid", "clothDeep", "clothDeep");
  line("clothLight", [[12, -78], [19, -74], [25, -68]]);

  // ============================================================ far arm (her left)
  form(spine([[12, -101, 3.4], [16, -94, 3], [17.5, -87, 2.8]]), "clothShade", "clothMid", "clothDeep", "clothDeep");
  form(spine([[17.5, -87, 2.8], [17.5, -80, 2.5], [16.5, -76, 2.3]]), "clothShade", "clothMid", "clothDeep", "clothDeep");
  form(spine([[16.5, -77, 2.7], [15.5, -74, 2.5]]), "leather", "leatherLight", "leatherDeep", "leatherDeep");
  form([[13.5, -75], [17.5, -75], [18.5, -71], [17, -68.5], [14, -69.5], [12.5, -72]],
    "skin", "skinLight", "skinShade", "skinDeep");

  // ============================================================ legs
  form(spine([[6, -73, 5.6], [7.5, -56, 4.6], [8.5, -41, 4]]), "clothShade", "clothMid", "clothDeep", "clothDeep");
  form(spine([[8.5, -41, 4.1], [8.5, -26, 3.2], [7.6, -11, 2.7]]), "leather", "leatherLight", "leatherDeep", "leatherDeep");
  form(spine([[-5, -73, 5.6], [-6, -56, 4.6], [-7, -41, 4]]), "clothShade", "clothMid", "clothDeep", "clothDeep");
  form(spine([[-7, -41, 4.1], [-8, -26, 3.2], [-9.5, -11, 2.7]]), "leather", "leatherLight", "leatherDeep", "leatherDeep");

  // feet, both planted
  form([[6, -11], [10.5, -10], [12.5, -6], [14, -2], [14, 0], [6, 0], [4.5, -4], [4.5, -8]],
    "leather", "leatherLight", "leatherDeep", "leatherDeep");
  form([[-14.5, -1], [-6.5, -1], [-6, -6], [-8.5, -10], [-13, -10], [-16, -5]],
    "leatherDeep", "leather", "ink", "ink");

  // ============================================================ coat tails over the thighs
  form([[-9, -74], [-3, -73], [-4, -64], [-7, -56], [-12, -58], [-12.5, -67]],
    "clothShade", "clothMid", "clothDeep", "clothDeep");
  form([[5, -74], [11, -74], [13, -66], [12.5, -58], [8, -60], [4, -67]],
    "clothShade", "clothMid", "clothDeep", "clothDeep");

  // boot tops and a knee break, so the legs read as two pieces each
  line("goldDeep", [[4, -41], [13, -40]]);
  line("goldShade", [[4, -42], [13, -41]]);
  line("leatherDeep", [[-13, -41], [-4, -40]]);
  line("goldDeep", [[-12, -42], [-5, -41]]);
  line("leatherDeep", [[5, -26], [12, -25]]);
  line("leatherDeep", [[-12, -26], [-5, -25]]);
  line("leatherLight", [[5, -24], [11, -23]]);
  line("leatherLight", [[-11, -24], [-5, -23]]);

  // ============================================================ torso: dark coat
  form(profile([
    [-102, 12.5], [-101, 14], [-98, 14.4], [-95, 13.8], [-92, 13.2], [-89, 12.6], [-86, 11],
    [-83, 9.4], [-80, 8.9], [-77, 9.8], [-74, 11.2], [-71, 12], [-68, 11.4], [-65, 9.6], [-63, 7.4],
  ]), "clothShade", "clothMid", "clothDeep", "clothDeep");

  // crimson bodice panel
  form(profile([
    [-100, 10.6], [-97, 12], [-94, 12.4], [-91, 12], [-88, 11.4], [-85, 9.8], [-82, 8.2],
    [-79, 7.8], [-76.5, 8.6], [-75, 8.2],
  ]), "red", "redLight", "redShade", "redDeep", { outline: false });

  // bust: two lit clusters, the far one narrower
  poly("redLight", [[-9, -92], [-4, -93], [-3, -89], [-6, -86], [-9, -88]]);
  poly("redLight", [[3, -91], [7, -91.5], [8, -88], [6, -86], [3, -87]]);
  line("redShade", [[-10, -85], [-7, -83.5], [-4, -84.5]]);
  line("redShade", [[2, -84], [5, -83], [8, -84.5]]);
  line("redDeep", [[-6.5, -83], [-7, -80]]);
  line("redDeep", [[3.5, -83], [3, -80]]);
  px("white", -7, -91);
  px("white", 5, -90);

  // folds in the bodice sides, so the red does not read as one flat block
  line("redShade", [[-11, -96], [-9.5, -91], [-8, -87]]);
  line("redShade", [[9.5, -95], [8.5, -90], [7.5, -87]]);
  line("redDeep", [[-10, -94], [-9, -90]]);
  line("redDeep", [[8.5, -93], [8, -89]]);

  // gold trim: collar, placket, belt
  line("goldDeep", [[-9, -100.5], [0, -102], [9, -100.5]]);
  line("gold", [[-9, -101.5], [0, -103], [9, -101.5]]);
  line("goldLight", [[-8, -102], [0, -103.5], [8, -102]]);
  line("goldDeep", [[0, -101], [0, -83]]);
  line("gold", [[0, -100], [0, -84]]);
  px("goldLight", 0, -96);
  px("goldLight", 0, -92);
  line("gold", [[-8, -81.5], [0, -80.5], [8, -81.5]]);
  form([[-9, -82], [0, -80.4], [9, -82], [8.6, -76.6], [0, -75.4], [-8.6, -77]],
    "goldShade", "gold", "goldDeep", "goldDeep");
  line("goldLight", [[-8, -81], [0, -79.6], [8, -81]]);
  rect("goldDeep", -2, -79.6, 3, 3);
  px("goldLight", -1.5, -79);

  // high collar behind the neck
  poly("clothDeep", [[-4.5, -104], [4.5, -104], [4, -99], [-4, -99]]);
  line("clothLight", [[-4, -102], [-1.5, -101]]);
  line("clothLight", [[4, -102], [1.5, -101]]);

  // ============================================================ near arm (her right, holds the katana)
  form(spine([[-13, -101, 3.6], [-17, -94, 3.1], [-19.5, -87, 2.9]]), "redShade", "red", "redDeep", "redDeep");
  form(spine([[-19.5, -87, 2.9], [-22, -80, 2.6], [-24.5, -73, 2.4]]), "redShade", "red", "redDeep", "redDeep");
  form([[-16, -103], [-10, -104.5], [-8.5, -100], [-11, -97], [-15.5, -98], [-17, -100.5]],
    "leather", "leatherLight", "leatherDeep", "leatherDeep");
  line("goldShade", [[-15.5, -102], [-10.5, -101]]);
  px("goldLight", -12, -103);

  // ============================================================ katana
  const H = [-25.5, -66];
  const d = [-0.36, 0.933];
  const n = [0.933, 0.36];
  const at = (t) => [H[0] + d[0] * t, H[1] + d[1] * t];
  const G = at(5), T = at(59);
  // blade: ink shell, then the bands across it
  bar("ink", [G[0], G[1]], [T[0], T[1]], 3.9, 1.2, false);
  bar("steelShade", [G[0] + n[0] * 1.2, G[1] + n[1] * 1.2], [T[0] + n[0] * 0.5, T[1] + n[1] * 0.5], 1.6, 0.5, false);
  bar("steel", [G[0], G[1]], [T[0], T[1]], 2.1, 0.6, false);
  bar("steelLight", [G[0] - n[0] * 0.9, G[1] - n[1] * 0.9], [T[0] - n[0] * 0.4, T[1] - n[1] * 0.4], 1.1, 0.4, false);
  bar("white", [at(9)[0] - n[0] * 1.3, at(9)[1] - n[1] * 1.3], [at(30)[0] - n[0] * 1.3, at(30)[1] - n[1] * 1.3], 0.7, 0.4, false);
  // guard
  bar("goldDeep", [G[0] + n[0] * 4.6, G[1] + n[1] * 4.6], [G[0] - n[0] * 4.6, G[1] - n[1] * 4.6], 3, 3, false);
  bar("gold", [G[0] + n[0] * 4, G[1] + n[1] * 4], [G[0] - n[0] * 4, G[1] - n[1] * 4], 1.6, 1.6, false);
  px("goldLight", G[0] - n[0] * 3, G[1] - n[1] * 3);
  // grip, pommel
  bar("leatherDeep", at(-11), at(4), 4.8, 4.4);
  bar("leather", [at(-9)[0] - n[0] * 0.8, at(-9)[1] - n[1] * 0.8], [at(2)[0] - n[0] * 0.8, at(2)[1] - n[1] * 0.8], 2.4, 2.6, false);
  for (const t of [-9, -6, -3, 0]) { px("goldShade", at(t)[0], at(t)[1]); }
  bar("goldDeep", at(-12.5), at(-10.5), 4.6, 4.4);

  // ---------------------------------------------------------------- hand gripping the hilt
  form([[-29.5, -69.5], [-25, -70.5], [-22.5, -66.5], [-24, -62.5], [-27.5, -63], [-30, -66]],
    "skin", "skinLight", "skinShade", "skinDeep");
  line("skinDeep", [[-29, -67.5], [-26, -66.5]]);
  line("skinDeep", [[-28.5, -65], [-25.5, -64]]);
  px("skinLight", -28, -68);
  px("skinLight", -27, -67);

  // ============================================================ neck and head
  form(profile([[-108, 3.3], [-103, 3.6], [-100, 3.9]]), "skinShade", "skin", "skinDeep", "skinDeep");
  form(profile([
    [-125, 2.0], [-123, 5.0], [-121, 6.6], [-119, 7.5], [-117, 7.9], [-115, 8.0], [-113, 7.8],
    [-111, 7.2], [-109, 6.2], [-108, 4.6], [-107, 2.2],
  ]), "skin", "skinLight", "skinShade", "skinDeep");
  // eyes, brows lifted
  line("hairDeep", [[-6, -119], [-3, -119.5]]);
  line("hairDeep", [[2, -119.5], [5, -119]]);
  poly("ink", [[-6, -117], [-3, -117], [-3, -115], [-6, -115.5]]);
  poly("ink", [[2, -117], [5, -117], [5, -115], [2, -115.5]]);
  px("white", -5, -116);
  px("white", 3, -116);
  // nose, mouth, blush, chin shadow
  px("skinShade", 0, -112);
  px("skinDeep", 0, -111);
  line("redShade", [[-1, -109.5], [1, -109.5]]);
  px("blush", -5, -111);
  px("blush", 4, -110);
  px("skinShade", 1, -108);

  // hair cap, open across the brow; the fringe arches over the forehead
  form([[-9.5, -111], [-10.5, -119], [-8, -124], [-3, -126], [3, -126], [8, -124], [10.5, -119], [9.5, -111],
        [7.5, -116], [6, -119], [2, -120.5], [-3, -120.5], [-6, -119], [-7.5, -116]],
    "hairMid", "hair", "hairShade", "hairDeep");
  line("hairLight", [[-6, -123], [-1, -125], [4, -124]]);
  line("hairMid", [[-8, -121], [-2, -124], [5, -123]]);
  // thin locks at the temples only, clear of the eyes
  poly("hairShade", [[-10.5, -117], [-11.5, -112], [-11, -104], [-13, -107], [-12.5, -114]]);
  poly("hairMid", [[-10, -117], [-10.8, -112], [-10.6, -106], [-12, -109]]);
  poly("hairShade", [[10, -117], [11.5, -112], [10.5, -105], [12.5, -108], [12, -114]]);
  poly("hairMid", [[9.8, -116], [10.8, -112], [10.2, -107], [11.5, -110]]);
  // band at the root of the ponytail
  form([[8, -121], [12.5, -120], [12.5, -117], [8, -118]], "goldShade", "gold", "goldDeep", "goldDeep");
  px("goldLight", 8.5, -120.5);
}