# 女剑士立绘 · 128 px（720p 游戏用）

用 **pixelfx** 的代码绘制：不是手绘位图，是纯代码画出来的像素图，改参数就能重渲。

- 画布 **144 × 168**，角色本体 **正好 128 像素高**（脚底 y=0，头顶 y=-127）
- 脚底锚点（pivot）在画布 **(80, 156)**，即 `meta.origin`
- 右手（画面左侧）持刀，刀尖斜向下、离身体，剪影干净
- 抬头挺胸：下巴抬起、肩线后展、胸廓前挺
- 全部**不透明像素**（无半透明），30 色
- 720p 下 1:1 直接摆放，约等于屏幕高度的 18%

## 文件

| 文件 | 说明 |
| --- | --- |
| `src/character.js` | **源文件**：调色板 + 全部几何/绘制代码 |
| `tools/render.mjs` | 渲染成 PNG（1x / 4x / 灰底 / 深底 / 720p 实机预览） |
| `tools/ascii.mjs` | 文字预览（字母代替颜色），没有图像查看器时用来看结构 |
| `out/character.png` | **1x 透明底**，直接放进游戏 |
| `out/character-4x.png` | 4 倍放大，透明底，看细节 |
| `out/character-preview.png` | 4 倍，灰底 |
| `out/character-dark.png` | 4 倍，深色底（游戏里通常是深背景） |
| `out/character-720p.png` | 1280×720 实机比例预览（站在地面线上） |
| `src/variants/v-b.js` `v-c.js` | 另两个方向的草稿（军装+马尾 / 轻甲+举刀） |

## 放进游戏

任意引擎（Godot / Unity / Phaser / Canvas）：

1. 导入 `out/character.png`，**过滤设为最近邻（Nearest / Point）**，不要压缩、不要 mipmap。
2. pivot / origin 设为**脚底中点**：像素坐标 `(80, 156)`，归一化是 `(0.5556, 0.9286)`。
3. 原生 720p 按 1:1 画；要放大的话用整数倍（2x → 256 px 高），非整数倍会糊。
4. 背景一般偏暗：这套配色（暗布、绯红、金、钢）在深色场景里对比最清楚。

Canvas 直接画：

```js
import { createFrame, createFx, composite } from "../pixelfx/src/core/index.js";
import * as heroine from "./src/character.js";

const frame = createFrame(144, 168);
createFx(heroine, { x: 80, y: 156 }).draw(frame);   // 静态立绘每帧重画一次也行，很快
const img = new ImageData(144, 168);
composite(frame, img.data, null);                   // null = 透明底
ctx.putImageData(img, screenX - 80, screenY - 156);  // screenX/Y 是脚底在屏幕上的位置
```

## 改

- 换配色：改 `src/character.js` 的 `palette`（同族 4 阶明暗别打乱，光源统一从左上）。
- 换姿势：躯干是 `profile([[-y, 半宽], ...])` 轮廓表驱动的；四肢、头发、刀是 `spine([[x, y, 半宽], ...])` 胶囊体驱动的。
- 重渲：`node tools/render.mjs`
- 看结构（没有图像查看器时）：`node tools/ascii.mjs`、`--bands`、`--zoom=-47,-127,35,0 --k=1`

## 注意

- 高度靠「脚底 y=0、头顶 y=-127」保证；`tools/render.mjs` 会打印 `pixelHeight`，改动后要确认还是 **128**。
- 描边是每个形体向外的 1 px 墨线，形状改大时注意别超出画布（渲染脚本会报 `touchesEdge` / `overflowsCanvas`）。
