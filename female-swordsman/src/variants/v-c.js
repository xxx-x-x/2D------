// Variant C — female swordsman: light leather armour, short red cape, katana raised out to her right.
// Canvas 160x180, feet at the origin, exactly 128 px tall (crown at y = -128, soles at y = 0).
// 3/4 turned to screen-left, chin up, chest out; katana in her right hand (screen left), blade up and out.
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
  // warm brown ramp for this variant's dark brown hair
  brunDeep: "#1d120c", brunShade: "#33201a", brun: "#4e3225", brunLight: "#7b5335", brunHi: "#a8774a",
};
const C = Object.fromEntries(Object.entries(palette).map(([k, v]) => [k, hex(v)]));

export const meta = {
  name: "Swordsman C", size: [160, 180], origin: [80, 168],
  duration: 1, loop: true, fps: 1,
  tags: ["character", "female", "swordsman", "variant"],
  bg: "light",
  desc: "Variant C: female swordswoman, light leather cuirass and short red cape, katana raised out at her side, chin up.",
};

export function draw(p) {
  const P = (color, pts, outline = true) => {
    p.poly(pts, C[color]);
    if (outline) p.polyline([...pts, pts[0]], C.ink);
  };
  const L = (color, pts) => p.polyline(pts, C[color]);
  const R = (color, x, y, w, h) => p.rect(x, y, w, h, C[color]);
  const X = (color, x, y) => p.px(x, y, C[color]);

  // A limb as a tapered capsule: a point per joint, a width at each joint. a/b clip the
  // polygon between two fractions of the half-width (-1 = left of the bone, +1 = right).
  const tubePoly = (pts, ws, a = 1, b = -1) => {
    const A = [], B = [];
    for (let i = 0; i < pts.length; i++) {
      const q0 = pts[Math.max(0, i - 1)], q1 = pts[Math.min(pts.length - 1, i + 1)];
      let dx = q1[0] - q0[0], dy = q1[1] - q0[1];
      const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
      const nx = -dy, ny = dx, w = ws[i] / 2;
      A.push([pts[i][0] + nx * w * a, pts[i][1] + ny * w * a]);
      B.push([pts[i][0] + nx * w * b, pts[i][1] + ny * w * b]);
    }
    return [...A, ...B.reverse()];
  };
  const tube = (color, pts, ws, outline = true, a = 1, b = -1) => P(color, tubePoly(pts, ws, a, b), outline);

  // ======================================================= 1. short cape, behind everything
  P("redShade", [[-12, -100], [2, -104], [13, -102], [21, -97], [27, -89], [30, -81], [29, -72],
    [26, -67], [23, -72], [19, -67], [15, -73], [11, -68], [7, -74], [3, -69], [-1, -75],
    [-5, -73], [-8, -82], [-9, -91], [-10, -97]]);
  P("redDeep", [[17, -89], [27, -90], [29, -81], [28, -73], [25, -68], [22, -73], [18, -69],
    [15, -75], [13, -73], [14, -81]], false);
  P("red", [[-9, -96], [2, -101], [12, -99], [19, -94], [22, -87], [18, -84], [13, -87],
    [8, -82], [2, -86], [-2, -82], [-5, -87], [-7, -91]], false);
  L("redLight", [[-10, -97], [1, -102], [11, -100], [18, -95], [21, -88]]);
  L("redDeep", [[11, -84], [13, -76], [12, -70]]);
  L("redLight", [[21, -82], [23, -75]]);
  L("goldDeep", [[1, -73], [5, -76], [9, -74]]);

  // ======================================================= 2. far leg (her left)
  const farLeg = [[7, -77], [8, -58], [9, -42], [9, -26], [10, -9]];
  const legW = [12, 11.5, 10, 9, 7];
  tube("clothShade", farLeg, legW, true);
  tube("clothMid", farLeg, legW, false, 1, 0.1);
  tube("leather", [[9, -27], [9, -14], [10, -9]], [9, 8, 7], true);
  P("leather", [[6, -9], [11, -9], [12, -6], [17, -4], [18, -1], [4, -1], [4, -6]]);
  L("goldShade", [[5, -8], [11, -8]]);

  // ======================================================= 3. near leg (her right)
  const nearLeg = [[-5, -76], [-6, -57], [-7, -41], [-8, -25], [-8, -9]];
  tube("clothShade", nearLeg, legW, true);
  tube("clothMid", nearLeg, legW, false, 1, 0.1);
  tube("leather", [[-7, -28], [-8, -15], [-8, -9]], [9, 8, 7], true);
  tube("leatherLight", [[-7, -28], [-8, -15], [-8, -9]], [9, 8, 7], false, 1, 0.15);
  P("leather", [[-4, -9], [-10, -9], [-13, -6], [-18, -4], [-18, -1], [-2, -1], [-2, -6]]);
  P("leatherLight", [[-4, -8], [-10, -8], [-12, -5.5], [-17, -4], [-17, -2], [-8, -2]], false);
  L("goldShade", [[-12, -8], [-3, -8]]);

  // ======================================================= 4. hips, tasset skirt, belt
  P("leather", [[-11, -76], [14, -77], [15, -69], [13, -62], [8, -64], [4, -60], [0, -64],
    [-4, -60], [-8, -64], [-13, -61], [-14, -69]]);
  P("leatherLight", [[-10, -75], [12, -76], [12, -71], [7, -73], [2, -70], [-3, -73], [-8, -70]], false);
  P("leatherDeep", [[-12, -66], [-8, -62], [-4, -63], [0, -66], [4, -62], [8, -66], [13, -63],
    [13, -60], [4, -61], [0, -65], [-4, -61], [-13, -62]], false);
  L("goldShade", [[-13, -61], [-8, -64], [-4, -60], [0, -64], [4, -60], [8, -64], [13, -62]]);

  // ======================================================= 5. torso: dark tunic under a leather cuirass
  P("clothShade", [[-12, -101], [15, -102], [16, -95], [14, -87], [11, -82], [13, -77],
    [-10, -77], [-12, -82], [-13, -88], [-13, -95]]);
  P("leather", [[-11, -99], [-6, -97], [-2, -94], [3, -95], [9, -98], [14, -100], [15, -94],
    [13, -87], [9, -82], [-8, -82], [-11, -88], [-12, -94]]);
  P("leatherLight", [[-10, -98], [-6, -96], [-3, -93], [2, -94], [6, -96], [10, -97], [11, -92],
    [9, -87], [4, -85], [-3, -85], [-9, -87], [-10, -93]], false);
  P("leatherDeep", [[10, -86], [13, -87], [13, -84], [9, -82], [-8, -82], [-10, -86],
    [-6, -84], [1, -86], [6, -84], [9, -85]], false);
  L("goldShade", [[-6, -97], [-2, -94], [3, -95], [9, -98]]);
  L("goldLight", [[-5, -98], [-2, -95], [3, -96], [8, -99]]);
  L("leatherDeep", [[-8, -86], [-3, -84], [1, -85]]);
  L("leatherDeep", [[5, -85], [9, -87]]);
  L("leatherLight", [[-9, -91], [-7, -94]]);
  P("leatherDeep", [[-12, -80], [14, -80], [14, -75], [-11, -75]]);
  R("leatherLight", -11, -79, 25, 1);
  P("gold", [[-2, -80], [2, -80], [2, -75], [-2, -75]]);
  R("goldLight", -1, -78, 2, 1);
  X("goldDeep", 0, -76);

  // ======================================================= 6. far forearm and hand on the hip
  P("leather", [[12, -89], [18, -87], [19, -82], [13, -81], [11, -84], [11, -87]]);
  P("leatherLight", [[12, -88], [17, -86], [17, -84], [12, -83]], false);
  P("skin", [[11, -82], [17, -82], [18, -78], [12, -77], [10, -79]]);
  P("skinShade", [[12, -80], [17, -80], [17, -78], [12, -78]], false);
  L("skinDeep", [[11, -80], [16, -79]]);

  // ======================================================= 7. neck and collar
  P("skin", [[-2, -111], [5, -110], [6, -103], [0, -101], [-3, -104], [-3, -108]]);
  P("skinShade", [[3, -109], [6, -107], [6, -103], [2, -102], [2, -105]], false);
  L("skinDeep", [[-2, -109], [0, -106], [3, -105]]);
  P("leather", [[4, -109], [9, -107], [10, -101], [5, -102]]);
  L("leatherLight", [[6, -107], [8, -106]]);

  // ======================================================= 8. head: hair silhouette, face on top
  // hair mass (crown and the back of the head)
  P("brunShade", [[-6, -122], [-4, -126], [1, -128], [6, -127], [10, -124], [11, -119],
    [11, -112], [9, -107], [6, -108], [4, -112], [1, -116], [-3, -119], [-6, -119]]);
  P("brun", [[-5, -122], [-3, -125], [1, -127], [6, -126], [9, -123], [10, -119], [10, -113],
    [8, -109], [6, -110], [5, -114], [2, -118], [-2, -120], [-5, -120]], false);
  P("brunLight", [[-4, -123], [-2, -126], [1, -127], [5, -126], [8, -124], [9, -121],
    [5, -124], [1, -125], [-3, -122]], false);
  L("brunLight", [[-4, -121], [-2, -124], [1, -126], [4, -125]]);
  L("brunDeep", [[8, -114], [9, -118]]);
  // face
  P("skin", [[-5, -122], [-2, -124], [3, -123], [6, -121], [7, -117], [6, -113], [4, -110],
    [0, -109], [-4, -110], [-6, -112], [-7, -115], [-6, -119]]);
  // nose
  P("skin", [[-6, -116], [-8, -115], [-8, -113], [-6, -112]], false);
  X("skinDeep", -7, -113);
  P("skinLight", [[-5, -120], [-2, -122], [2, -122], [4, -120], [1, -119], [-2, -119]], false);
  P("skinShade", [[4, -113], [7, -114], [7, -117], [5, -115]], false);
  L("skinShade", [[-6, -111], [-3, -110], [1, -109]]);
  L("skinDeep", [[-3, -109], [0, -108]]);
  // eyes
  R("ink", -6, -118, 3, 1); X("ink", -5, -117); X("skinLight", -4, -117);
  R("ink", 1, -118, 2, 1); X("ink", 2, -117); X("skinLight", 1, -117);
  L("brunShade", [[-7, -119], [-5, -120]]);
  L("brunShade", [[1, -120], [3, -119]]);
  // mouth, blush, ear
  L("skinDeep", [[-6, -111], [-4, -111]]);
  X("blush", -3, -112); X("blush", -5, -113);
  P("skinShade", [[5, -117], [7, -116], [7, -113], [5, -114]], false);
  // fringe over the forehead
  P("brun", [[-6, -121], [-5, -125], [0, -128], [5, -127], [8, -123], [7, -121], [3, -122],
    [-1, -121], [-4, -120], [-6, -120]]);
  P("brunLight", [[-5, -122], [-3, -126], [0, -127], [4, -126], [6, -123], [3, -124],
    [-1, -123], [-4, -122]], false);
  L("brunHi", [[-3, -124], [0, -126], [3, -125]]);
  L("brunDeep", [[-5, -120], [-2, -121], [2, -122], [6, -121]]);
  // lock in front of the ear
  P("brun", [[8, -119], [10, -116], [10, -111], [8, -107], [7, -111], [7, -115]]);
  P("brunLight", [[8, -118], [9, -115], [9, -112], [8, -109]], false);
  L("redShade", [[8, -115], [10, -116]]);
  X("red", 9, -115);
  X("goldLight", 9, -116);

  // ======================================================= 9. katana
  const handC = [-27, -74.5];
  const tip = [-53, -124.5];
  let ux = tip[0] - handC[0], uy = tip[1] - handC[1];
  const ul = Math.hypot(ux, uy); ux /= ul; uy /= ul;      // along the blade, toward the tip
  const nx = -uy, ny = ux;                                // across, toward screen up-right
  const at = (t, w = 0) => [handC[0] + ux * t + nx * w, handC[1] + uy * t + ny * w];
  const GL = 5;                                           // the guard sits 5 px up the blade
  // handle
  P("redDeep", [at(-8.5, 2.2), at(GL - 1, 2.2), at(GL - 1, -2.2), at(-8.5, -2.2)]);
  P("redShade", [at(-7.5, 1.4), at(-3.5, 1.4), at(-3.5, -1.2), at(-7.5, -1.2)], false);
  L("red", [at(-8, 1.6), at(GL - 1.5, 1.6)]);
  X("goldLight", at(-6.5, 0.4)[0], at(-6.5, 0.4)[1]);
  X("gold", at(-3.6, -0.6)[0], at(-3.6, -0.6)[1]);
  X("goldLight", at(-1.2, 0.4)[0], at(-1.2, 0.4)[1]);
  P("goldShade", [at(-9, 2.6), at(-8.4, 2.6), at(-8.4, -2.6), at(-9, -2.6)]);
  X("goldLight", at(-8.7, 1.4)[0], at(-8.7, 1.4)[1]);
  X("goldLight", at(-8.7, -1.4)[0], at(-8.7, -1.4)[1]);
  // tsuba
  P("gold", [at(GL - 1, 4.6), at(GL + 1.6, 0), at(GL - 1, -4.6), at(GL - 2, 0)]);
  L("goldLight", [at(GL - 1.2, 3.4), at(GL + 0.6, 0), at(GL - 1.2, -3.4)]);
  // blade
  P("steel", [at(GL + 1.6, 1.9), at(ul - 6, 1.7), at(ul, 0.4), at(ul - 6, -1.7), at(GL + 1.6, -1.9)]);
  L("steelLight", [at(GL + 2.5, 1.2), at(ul - 7, 1.1)]);
  L("steelShade", [at(GL + 3, -1.5), at(ul - 9, -1.4)]);
  L("white", [at(GL + 24, 1.2), at(GL + 34, 1.0)]);
  X("white", at(ul - 4, -0.4)[0], at(ul - 4, -0.4)[1]);

  // ======================================================= 10. near arm, pauldron, hand
  const arm = [[-11, -100], [-17, -94], [-22, -87], [-24.5, -80]];
  tube("clothMid", arm, [11, 9.5, 8.5, 7], true);
  tube("clothLight", arm, [11, 9.5, 8.5, 7], false, 1, 0.05);
  tube("leather", [[-22.5, -87], [-24.5, -80]], [9, 7.5], true);
  tube("leatherLight", [[-22.5, -87], [-24.5, -80]], [9, 7.5], false, 0.9, -0.4);
  // pauldron
  P("leather", [[-13, -102], [-6, -102], [-3, -99], [-6, -96], [-12, -96], [-14, -99]]);
  P("leatherLight", [[-13, -101], [-7, -101], [-4, -99], [-8, -98], [-12, -98]], false);
  L("goldShade", [[-13, -97], [-10, -95.5], [-5, -95.5]]);
  // hand gripping the hilt
  const h = at(0, 0);
  P("skin", [[h[0] - 3.6, h[1] - 3], [h[0] + 3, h[1] - 3.6], [h[0] + 3.6, h[1] + 2.6],
    [h[0] - 2.6, h[1] + 3.4]]);
  L("skinShade", [[h[0] + 3.2, h[1] - 2.6], [h[0] + 3.6, h[1] + 2.2], [h[0] - 2, h[1] + 3.2]]);
  L("skinDeep", [at(-2.2, -2.8), at(-2.2, 2.8)]);
  L("skinDeep", [at(0.8, -3), at(0.8, 3)]);
  X("skinLight", h[0] - 1.5, h[1] - 2);
}
