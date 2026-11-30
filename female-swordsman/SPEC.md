# 女剑士立绘（128 px 高，720p 游戏用）

## 目标
一个 128 像素高的女性角色立绘：**右手持刀**（她的右手＝画面左侧），**抬头挺胸**（下巴略抬、胸口挺起、肩膀后展）。
素材给 720p（1280x720）游戏用，所以 128px 高约等于屏幕高度的 18%。

## 画布与坐标（务必遵守，方便互相比对）
- 画布：160 x 180。`meta.size = [160, 180]`
- 脚底原点：`meta.origin = [80, 168]`（屏幕空间里脚底所在像素）
- `draw(p)` 里用**局部坐标**：脚底 = (0, 0)，向上是**负 y**。
- 身高：头顶（含头发）y = -128，脚底 y = 0。**总高正好 128 px**，不要超出。
- 左右：x 为负 = 画面左侧 = 她的右手边。所以刀在 x<0 一侧。
- 角色大致左右居中（x 约 -55 .. +40 之间），四周留出余量，不要贴边。

## 姿态
- 站姿，正面稍侧（3/4），重心落在一只脚上（contrapposto）。
- 右手（画面左）握刀。刀的方向自由发挥，但要能一眼看清是刀（护手、刃、柄）。
- 抬头挺胸：下巴微抬，肩线后展，胸廓前挺，不要驼背。
- 另一只手可以自然垂放、叉腰、按在刀鞘上。

## 调色板（统一用这套色名，方便比较）
```js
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
```
想加色可以加，但主色保持这套的明暗层次（每块面 3~4 阶硬边，不做平滑渐变）。

## 技术约定
- 用 pixelfx 的 Painter API（见 `pixelfx/docs/AUTHORING.md` 与 `pixelfx/src/core/painter.js`）：
  `p.poly(pts, color)` 填充多边形、`p.polyline(pts, color)` 画线、`p.rect`、`p.px`、`p.line`、`p.circle`。
- 参考做法：`pixelfx/src/characters/kitsune-ronin.js`（手绘多边形 + 1px 墨线 + 块面明暗）。
- 所有随机都必须固定（不要用 Math.random），保证每次渲染一致。
- 只用不透明像素（alpha 全 1），不要半透明。

## 画质要求（像素画标准）
- 1px 墨线描外轮廓；内部块面用 2~4 阶硬边明暗，**不要平滑渐变**。
- 光源统一来自**左上方**：左上亮、右下暗。
- 128px 高度下人脸只有约 18px 高：五官要少而准（2 个眼睛 + 眉 + 1~2px 鼻子 + 嘴），不要糊成一团。
- 剪影第一：缩到 1x 也要一眼看出是「拿刀的女人」。

## 文件与边界
- 你的文件：`src/variants/<你的名字>.js`（导出 `palette` / `meta` / `draw`），输出图在 `out/variants/`。
- **不要**修改 `src/character.js`、`tools/render.mjs`、或别人的文件。
- 渲染：`node tools/render.mjs --src src/variants/v-b.js --out out/variants --name v-b`
  会输出 `v-b.png`(1x 透明) / `v-b-4x.png`(4 倍) / `v-b-preview.png`(4 倍灰底) / `v-b-720p.png`(720p 实机预览)。
