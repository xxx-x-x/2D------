// Variant B - female swordsman: ink-blue military greatcoat (split hem, lifted tails), high ponytail,
// katana held low at her right side (screen-left) with the tip down. 3/4 body turned towards screen-left,
// weight on the far (screen-right) leg.
// Canvas 160x180, origin [80,168], feet at (0,0), top of hair at y=-127 => exactly 128 px tall.
import { hex } from "../../../pixelfx/src/core/index.js";

export const palette = {
  ink: "#1a1520",
  skinDeep: "#a9614f", skinShade: "#c97f63", skin: "#e8a884", skinLight: "#f8cdab", blush: "#e0857d",
  hairDeep: "#191624", hairShade: "#262a45", hairMid: "#3b4468", hair: "#5b6b96", hairLight: "#93a6d0",
  clothDeep: "#1b1a24", clothShade: "#2a2836", clothMid: "#3d3a4d", clothLight: "#57526b",
  redDeep: "#4e1a26", redShade: "#7c2534", red: "#b23a44", redLight: "#dd6a68",
  goldDeep: "#5c3f1c", goldShade: "#94682a", gold: "#c99a44", goldLight: "#f0d489",
  steelDeep: "#3c414f", steelShade: "#6b7387", steel: "#a8b2c4", steelLight: "#e2eaf5", white: "#ffffff",
  leatherDeep: "#2a1d18", leather: "#4a3229", leatherLight: "#6d4b3a",
  coatDeep: "#0d1019", coatShade: "#171d2c", coatMid: "#232c42", coat: "#33415e", coatLight: "#4a5a7d", coatHi: "#6d7fa3",
};
const C = Object.fromEntries(Object.entries(palette).map(([k, v]) => [k, hex(v)]));
const K = (v) => (typeof v === "string" ? C[v] : v);

export const meta = {
  name: "Swordswoman B - Greatcoat",
  size: [160, 180],
  origin: [80, 168],
  duration: 1, loop: true, fps: 1,
  tags: ["character", "swordsman", "greatcoat", "ponytail", "female"],
  bg: "light",
  desc: "128px female swordsman: ink-blue military greatcoat, split flying hem, high ponytail, katana held at her right side, tip down.",
};

// katana axis: pommel -> tsuba -> tip (local px)
const POM = [-13.5, -78], TSU = [-18.0, -64.5], TIP = [-34.0, -17.0];

export function draw(p) {
  // local space: feet (0,0), up = -y. light from the upper left.
  const P = (c, pts, outline = true) => {
    p.poly(pts, K(c));
    if (outline) p.polyline([...pts, pts[0]], C.ink);
  };
  const F = (c, pts) => p.poly(pts, K(c));
  const L = (c, pts) => p.polyline(pts, K(c));
  const R = (c, x, y, w, h) => p.rect(x, y, w, h, K(c));
  const X = (c, x, y) => p.px(x, y, K(c));

  // straight tapered band; cols = [lower-right(dark), mid, upper-left(lit)]
  const band = (ax, ay, bx, by, hw, cols, ink = true) => {
    const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
    const pad = hw + 2;
    const x0 = Math.min(ax, bx) - pad, x1 = Math.max(ax, bx) + pad;
    const y0 = Math.min(ay, by) - pad, y1 = Math.max(ay, by) + pad;
    const pass = (half, pick) => p.shade(x0, y0, x1, y1, (x, y, o) => {
      const rx = x - ax, ry = y - ay;
      const t = rx * ux + ry * uy;
      if (t < -0.5 || t > len + 0.5) return;
      const s = rx * nx + ry * ny;
      if (Math.abs(s) > half) return;
      o.c = K(pick(s / half));
    });
    if (ink) pass(hw + 1, () => "ink");
    pass(hw, (k) => (k > 0.34 ? cols[2] : k < -0.34 ? cols[0] : cols[1]));
  };

  // ================= 1. high ponytail, lit from the upper left =================
  P("hairShade", [[4, -122], [9, -126], [15, -127], [20, -125], [24, -121], [26, -116], [25, -111],
    [22, -106], [19, -101], [16, -96], [13, -93], [11, -97], [12, -103], [14, -109], [14, -115],
    [11, -120], [7, -121]]);
  F("hairMid", [[6, -121], [11, -124], [16, -124], [20, -120], [21, -115], [19, -110], [16, -105],
    [14, -101], [12, -98], [13, -103], [14, -109], [13, -115], [10, -118]]);
  F("hair", [[7, -120], [12, -122], [16, -121], [19, -117], [19, -112], [17, -107], [15, -103],
    [13, -100], [14, -106], [15, -112], [13, -116], [10, -118]]);
  F("hairLight", [[8, -122], [12, -124], [16, -122], [17, -119], [13, -120], [10, -119]]);
  L("hairLight", [[13, -122], [17, -119]]);
  L("hairShade", [[22, -116], [21, -111], [19, -106], [16, -100]]);
  L("hairDeep", [[18, -114], [17, -109], [15, -103], [14, -98]]);
  L("hairDeep", [[12, -117], [13, -111], [12, -105]]);

  // ================= 2. far arm (screen-right, behind the torso) =================
  band(7.6, -102, 10.4, -79, 1.9, ["coatDeep", "coatShade", "coatMid"]);

  // ================= 4. legs =================
  // far leg (screen-right, weight bearing)
  P("coatMid", [[1, -80], [8, -80], [8, -56], [8, -40], [8, -38], [1, -38], [1, -58]]);
  F("coatShade", [[5, -78], [8, -78], [8, -40], [5, -40]]);
  L("coatLight", [[2, -78], [2, -40]]);
  // near leg (screen-left, relaxed, knee a touch forward)
  P("coatMid", [[-8, -80], [-1, -80], [-2, -58], [-3, -40], [-3, -38], [-9, -38], [-8, -58]]);
  F("coatShade", [[-5, -78], [-1, -78], [-1, -40], [-5, -40]]);
  L("coatLight", [[-7, -78], [-8, -40]]);

  // boots: tapered shaft + cuff + a compact foot, toe pointing screen-left
  band(-6.4, -39, -6.8, -8, 2.5, ["leatherDeep", "leather", "leatherLight"]);
  band(-10, -39.5, -3, -39.5, 1.6, ["leatherLight", "leather", "leatherDeep"]);
  P("leatherDeep", [[-9, -8], [-4, -8], [-4, 0], [-14, 0], [-14, -3], [-10, -6]]);
  F("leather", [[-8, -7], [-5, -7], [-5, -1], [-13, -1], [-13, -4]]);
  L("leatherLight", [[-13, -3], [-10, -6]]);
  L("steelDeep", [[-14, 0], [-4, 0]]);
  band(4.8, -39, 5.0, -8, 2.5, ["leatherDeep", "leather", "leatherLight"]);
  band(1, -39.5, 9, -39.5, 1.6, ["leatherLight", "leather", "leatherDeep"]);
  P("leatherDeep", [[2, -8], [7, -8], [7, 0], [-1, 0], [-1, -3], [2, -6]]);
  F("leather", [[3, -7], [6, -7], [6, -1], [0, -1], [0, -4]]);
  L("leatherLight", [[0, -3], [3, -6]]);
  L("steelDeep", [[-1, 0], [7, 0]]);

  // ================= 5. greatcoat skirt: split hem, tails lifting =================
  // near panel (screen-left), overlaps the outer thigh so it never detaches
  P("coatMid", [[-9, -82], [-1, -82], [-2, -70], [-5, -60], [-8, -52], [-10, -48], [-15, -46],
    [-19, -47], [-19, -50], [-16, -56], [-13, -65], [-11, -74]]);
  F("coat", [[-9, -80], [-2, -80], [-3, -70], [-6, -60], [-9, -53], [-11, -49], [-15, -47],
    [-17, -48], [-17, -51], [-14, -57], [-11, -66]]);
  L("coatLight", [[-10, -78], [-11, -69], [-13, -60], [-16, -52]]);
  L("coatShade", [[-3, -79], [-4, -71], [-7, -62], [-10, -54]]);
  L("coatDeep", [[-11, -72], [-13, -63], [-16, -54]]);
  L("coatHi", [[-18, -48], [-17, -51]]);
  // far panel (screen-right), turned away so it stays a step darker
  P("coatShade", [[1, -82], [9, -82], [11, -73], [15, -64], [19, -56], [22, -50], [22, -47],
    [17, -46], [11, -49], [7, -55], [3, -66], [2, -76]]);
  F("coatMid", [[2, -80], [8, -80], [10, -72], [14, -64], [18, -56], [18, -53], [14, -57],
    [10, -63], [6, -70], [3, -77]]);
  L("coat", [[3, -78], [7, -70], [11, -61], [16, -54]]);
  L("coatDeep", [[6, -76], [9, -68], [13, -60]]);
  L("coatHi", [[21, -49], [18, -51]]);

  // ================= 6. greatcoat body =================
  P("coatMid", [[-12, -104], [-5, -108], [4, -108], [9, -104], [10, -98], [9, -92], [8, -86],
    [6, -82], [-1, -80], [-9, -83], [-12, -89], [-12, -97]]);
  F("coatShade", [[7, -105], [10, -98], [9, -92], [8, -86], [6, -82], [2, -81], [3, -88], [5, -95], [6, -101]]);
  F("coat", [[-11, -103], [-6, -107], [2, -107], [6, -104], [7, -98], [6, -91], [4, -85],
    [-1, -82], [-7, -85], [-9, -91], [-10, -97]]);
  F("coatLight", [[-11, -102], [-8, -106], [-3, -107], [-1, -105], [-2, -99], [-4, -93], [-6, -87]]);
  L("coatHi", [[-10, -101], [-7, -105], [-4, -106]]);
  L("coatDeep", [[1, -104], [2, -96], [1, -88]]);

  // neck
  P("skinShade", [[-3, -111], [3, -111], [4, -105], [2, -102], [-3, -102], [-4, -106]]);
  F("skin", [[-3, -110], [1, -110], [2, -105], [1, -103], [-2, -103], [-3, -106]]);
  F("skinDeep", [[2, -110], [4, -108], [3, -103], [1, -103], [2, -105]]);

  // stand collar (narrow, steel edged), sits lower so the neck reads
  P("coatShade", [[-5, -106], [4, -106], [5, -102], [-1, -100], [-6, -102]]);
  L("steel", [[-4, -105], [3, -105]]);
  X("steelLight", -3, -105);
  X("steelLight", 2, -105);

  // epaulettes
  P("steelDeep", [[-12, -104], [-7, -108], [-6, -105], [-11, -101]]);
  L("steelShade", [[-11, -104], [-7, -107]]);
  X("steelLight", -9, -105);
  P("steelDeep", [[7, -106], [10, -103], [10, -100], [7, -103]]);
  X("steelShade", 8, -104);

  // double-breasted buttons
  for (const y of [-99, -93, -87]) { X("gold", -2, y); X("goldLight", -3, y); X("gold", 3, y); }

  // belt
  P("leatherDeep", [[-9, -84], [7, -84], [8, -81], [-1, -79], [-10, -81]]);
  F("leather", [[-8, -83], [2, -83], [2, -81], [-1, -80], [-8, -81]]);
  L("leatherLight", [[-8, -83], [-2, -83]]);
  P("gold", [[-4, -84], [0, -84], [0, -80], [-4, -80]]);
  L("goldLight", [[-4, -84], [-1, -84]]);

  // ================= 7. near arm (screen-left), lit on its outer edge =================
  band(-10.6, -101, -15.2, -72.5, 2.0, ["coatShade", "coat", "coatLight"]);
  // shadow the near arm throws across the coat; also welds sleeve to body with no seam
  F("coatShade", [[-13.5, -84], [-9.0, -84], [-7.5, -68], [-13.5, -65], [-15.0, -72]]);
  // cuff
  R("coatDeep", -18, -77, 5, 4);
  L("steelShade", [[-17, -76], [-14, -74]]);

  // far hand resting on the hip
  P("skinShade", [[8, -80], [12, -79], [12, -75], [9, -73], [6, -75]]);
  F("skin", [[8, -79], [11, -78], [11, -75], [8, -75]]);
  X("skinLight", 8, -79);

  // ================= 8. katana =================
  const [px0, py0] = POM, [px1, py1] = TSU, [px2, py2] = TIP;
  const L0 = Math.hypot(px2 - px0, py2 - py0);
  const ux = (px2 - px0) / L0, uy = (py2 - py0) / L0;
  const at = (t) => [px0 + ux * t, py0 + uy * t];
  const g0 = at(2), g1 = at(13);
  const b0 = at(15), b1 = at(42), b2 = at(58), b3 = at(63);
  band(g0[0], g0[1], g1[0], g1[1], 1.7, ["leatherDeep", "leather", "leatherLight"]);
  X("goldShade", Math.round(at(6)[0]), Math.round(at(6)[1]));
  X("gold", Math.round(at(9)[0]), Math.round(at(9)[1]));
  X("goldShade", Math.round(at(11)[0]), Math.round(at(11)[1]));
  {
    const nx = -uy, ny = ux, k = 4.4;
    band(px1 - nx * k, py1 - ny * k, px1 + nx * k, py1 + ny * k, 1.1, ["steelDeep", "steelShade", "steel"]);
    X("goldDeep", Math.round(px1 - nx * 2), Math.round(py1 - ny * 2));
  }
  band(b0[0], b0[1], b1[0], b1[1], 1.9, ["steelShade", "steel", "steelLight"]);
  band(b1[0], b1[1], b2[0], b2[1], 1.9, ["steelShade", "steel", "steelLight"]);
  band(b2[0], b2[1], b3[0], b3[1], 1.0, ["steelShade", "steel", "steelLight"]);
  X("white", Math.round(at(22)[0]) - 1, Math.round(at(22)[1]) - 1);
  X("steelLight", Math.round(at(30)[0]) - 1, Math.round(at(30)[1]) - 1);
  X("steelLight", Math.round(at(38)[0]) - 1, Math.round(at(38)[1]) - 1);
  P("goldShade", [[Math.round(px0) - 1, Math.round(py0) + 1], [Math.round(px0) + 2, Math.round(py0) + 1],
    [Math.round(px0) + 2, Math.round(py0) - 2], [Math.round(px0) - 1, Math.round(py0) - 2]]);
  L("goldLight", [[Math.round(px0), Math.round(py0) - 1], [Math.round(px0) + 1, Math.round(py0) - 1]]);
  // fist wrapping the grip
  {
    const h = at(8), cx = Math.round(h[0]), cy = Math.round(h[1]);
    P("skinShade", [[cx - 3, cy - 2], [cx + 2, cy - 2], [cx + 2, cy + 2], [cx - 1, cy + 3], [cx - 3, cy + 1]]);
    F("skin", [[cx - 2, cy - 2], [cx + 1, cy - 2], [cx + 1, cy + 1], [cx - 2, cy + 2]]);
    X("skinLight", cx - 2, cy - 2);
    X("skinDeep", cx + 1, cy);
    X("skinDeep", cx - 1, cy + 2);
  }

  // ================= 9. head =================
  // back hair
  P("hairShade", [[-7, -122], [-4, -125], [1, -127], [6, -126], [9, -122], [10, -118], [9, -114],
    [7, -111], [5, -113], [6, -117], [4, -120], [0, -122], [-4, -122], [-7, -119]]);
  F("hairMid", [[-6, -121], [-3, -124], [1, -125], [5, -124], [8, -121], [8, -117], [6, -114],
    [5, -117], [4, -119], [0, -120], [-4, -120]]);
  L("hairLight", [[-4, -124], [0, -125], [4, -124], [7, -121]]);
  L("hairDeep", [[6, -120], [7, -116]]);

  // face
  P("skin", [[-5, -122], [-6, -120], [-7, -118], [-7, -115], [-8, -113], [-7, -112], [-6, -111],
    [-4, -110], [-1, -109], [2, -110], [5, -112], [7, -115], [7, -118], [6, -120], [3, -122], [-1, -123]]);
  F("skinShade", [[2, -111], [5, -112], [7, -115], [7, -118], [5, -120], [4, -117], [4, -113]]);
  F("skinLight", [[-6, -121], [-3, -122], [-1, -121], [-2, -118], [-4, -119]]);
  // nose: lit tip on the profile, ink notch under it
  R("skinLight", -8, -114, 1, 1);
  R("skinShade", -7, -113, 1, 1);
  R("ink", -6, -112, 1, 1);
  R("blush", -5, -114, 1, 1);
  R("blush", 4, -114, 1, 1);
  // mouth
  R("skinDeep", -5, -110, 1, 1);
  R("ink", -4, -110, 1, 1);
  R("skinDeep", -3, -110, 1, 1);
  // eyes
  R("ink", -5, -119, 3, 2);
  R("steelLight", -5, -119, 1, 1);
  R("ink", 1, -119, 2, 2);
  R("steelLight", 1, -119, 1, 1);
  // brows
  R("hairDeep", -6, -120, 3, 1);
  R("hairDeep", 1, -120, 2, 1);

  // swept fringe: lowest row is -121, so the brows and eyes stay clear
  P("hairShade", [[-8, -121], [-7, -123], [-4, -125], [0, -126], [4, -126], [7, -124], [7, -122],
    [2, -122], [-2, -122], [-5, -122]]);
  F("hairMid", [[-7, -122], [-5, -124], [-1, -125], [3, -125], [6, -124], [6, -123], [2, -123],
    [-2, -123], [-5, -123]]);
  F("hair", [[-6, -123], [-3, -124], [1, -125], [4, -124], [3, -123], [0, -123], [-3, -122], [-5, -122]]);
  L("hairLight", [[-5, -124], [-1, -125], [3, -124]]);
  L("hairDeep", [[-1, -123], [-4, -122]]);
  // far lock falling in front of the ear
  P("hairShade", [[6, -122], [8, -119], [9, -114], [8, -110], [7, -113], [6, -117]]);
  L("hairMid", [[8, -119], [8, -113]]);
  L("hairDeep", [[7, -117], [7, -112]]);

  // ponytail tie at the back of the crown
  P("redDeep", [[3, -125], [8, -126], [8, -123], [4, -122]]);
  L("goldShade", [[4, -124], [7, -125]]);
  X("goldLight", 5, -124);
  X("red", 6, -123);
}