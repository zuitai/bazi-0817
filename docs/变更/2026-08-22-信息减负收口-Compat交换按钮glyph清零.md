# 变更记录：信息减负收口 —— Compat 交换按钮 glyph 清零

> 日期：2026-08-22
> 类型：glyph 清零收口补丁（信息减负批次 G5 遗留项）

---

## 改动概述

信息减负轮 G5 上报的最后一处文本符号图标残留——合盘页「⇄」字符交换按钮——替换为 Icon 雪碧图 `swap` 线性图标，全站 glyph 清零至此收口。

## 改了哪里

- `prototype/src/pages/Compat.tsx`（约 260 行）：`.swap-btn` 按钮内的「⇄」字符改为 `<Icon name="swap" />`。aria-label / title / onClick 交换逻辑与按钮结构完全不动。
- `prototype/public/assets/icons.svg`：**零改动**。经核实 `swap` symbol 已在上一轮「图标线宽收敛1.5」提交（30dd0c2）中存在（左右双向箭头，viewBox 24、随 `svg.icon` 全局样式 stroke=currentColor / 线宽 1.5），语义风格与本次要求完全一致，直接复用、不重复新增。

## 为什么改

本项目已多轮推进「glyph 清零」（文本符号图标全量替换为 SVG 雪碧图线性图标），G5 批次上报 Compat 交换按钮为全站唯一残留，需补齐以完成收口。

## 影响范围

仅合盘页（/compat）交换按钮的视觉呈现；按钮尺寸（min 44px 触控区）、颜色（继承按钮 `--green` 文字色）、交互与无障碍属性均不变。无核心逻辑改动，无风险。

## 验证情况

- `npx tsc --noEmit`：通过（无输出）。
- `npm run build`：绿（✓ built in 1.41s；chunk 体积警告为历史既有，非本次引入）。
- `grep -rn "⇄" src/`：零命中。

## 关联

- 前序变更：docs/变更/2026-08-22-用户端剩余页面glyph清零收尾.md（本轮为其收口补遗）
- 评审：待主智能体触发独立评审
