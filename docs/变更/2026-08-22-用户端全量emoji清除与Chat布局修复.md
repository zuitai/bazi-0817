# 变更：用户端全量 emoji 清除与 Chat 布局修复

- 日期：2026-08-22
- 执行：子智能体 A1（任务书：用户端 emoji 全量清除）
- 范围：用户端页面 + 公共组件 + icons.svg 雪碧图；ChartChat 布局重建；本轮补评审红项（公共组件漏清 3 处、双锁重影、icons.svg 死 symbol 清理、留痕）
- 结果：`npm run build`（tsc + vite）零报错，绿；rg 扫 src/components 与 src/pages 确认 0 处彩色 emoji；无头浏览器截图确认锁定按钮单锁图标

---

## 一、改动动机

用户端仍残留两处彩色 emoji（🔒 / 🌐，公共组件层）且 locked 按钮存在「组件自带锁 + 页面子级锁」双锁重影；icons.svg 内 3 个 symbol 无任何引用方。老板已拍板图标统一线性 SVG 描边，彩色 emoji 全清。

## 二、修改清单

### 1. 公共组件层修复（本轮评审红项①，重打绿）

| 文件 | 改动 |
|---|---|
| `src/components/ui/Button.tsx` | `variant === 'locked'` 分支的 `<span>🔒</span>` → `<LockIcon size={14} />`（从 ./LockIcon 导入；锁语法由组件统一承担，全部 locked 按钮获得单锁） |
| `src/components/ui/UnlockGuideModal.tsx` | 弹窗标题「这是会员内容」前 🔒 → `<LockIcon size={16} />` |
| `src/components/ui/LanguageSwitcher.tsx` | 触发按钮 🌐 → `<Icon name="globe" size={14} className="text-ink-secondary" />`（复用 icons.svg 既有 globe symbol，未新建文件） |

### 2. 双锁重影根治（本轮）

Button 的 locked 分支自带锁图标后，页面子级 `<LockIcon>` 成为重复，逐一删除：

- `src/pages/chart/ChartFortune.tsx`：「解锁完整解读」按钮内子级 `<LockIcon size={14} />` 删除（现有 2 处 locked 按钮 = 流年卡「AI 深度解读（会员）」+ 锁定区「解锁完整解读」，均单锁）;
- `src/pages/Daily.tsx`：「解锁会员查看 AI 增强版」按钮内子级 `<LockIcon size={14} />` 删除 + 清理已无引用的 LockIcon import；
- 其余 `<Button variant="locked"`（Compat.tsx / Calendar.tsx / ChartFortune.tsx:119）一律无子级锁，经逐一确认无需改。

### 3. icons.svg 清理（本轮）

- 删除 3 个零引用 symbol：`compass`、`dice`、`flower`（rg 全库确认为 0 引用；Diff 佐证：剩余 50 个 symbol 无重复）；误伤的 `hand` 重复已修复（50 个 symbol = 原 53 - 3 死 symbol）。

### 4. 上轮已做（本变更覆盖，改写简述）

**用户端页面 emoji 全量替换**（上轮完成，本轮复核 0 残留）：

| 文件 | 替换内容（篇幅） |
|---|---|
| `src/pages/Home.tsx` | 轮播英雄区等 emoji → Icon/LockIcon（与 C 六页打磨同文件：emoji 替换属本文档、布局改动属 C 文档） |
| `src/pages/Login.tsx` | 登录卡 emoji → Icon/LockIcon |
| `src/pages/Me.tsx` | 「我的空间」概览 emoji → 雪碧图 Icon；`.quota-card` 复刻类名保留未动 |
| `src/pages/Compat.tsx` | 合盘页 emoji → Icon（star 等） |
| `src/pages/Daily.tsx` | 每日页 emoji → Icon/LockIcon（与 C 六页打磨同文件：emoji 替换属本文档、间距 token 化属 C 文档） |
| `src/pages/chart/ChartChat.tsx` | ① 附件按钮 🔒→Icon、状态 emoji 清除；② **布局重建**（见下节） |
| `src/pages/chart/ChartFortune.tsx` | 会员区 emoji → LockIcon/Icon（与 C 六页打磨同文件：emoji 替换属本文档、大运卡密度属 C 文档） |
| `src/pages/chart/ChartDetail.tsx` | emoji → Icon（与 C 同文件：emoji 属本文档、按钮主次分层属 C 文档） |
| `src/pages/chart/ChartNew.tsx` | 排盘表单 emoji → Icon |
| `src/pages/chart/ChartReport.tsx` | 报告目录/章节 emoji → Icon/LockIcon |
| `src/pages/celebrity/CelebrityDetail.tsx` | 名人详情 emoji → Icon（与 C 同文件：emoji 属本文档、印章置标题旁属 C 文档） |
| `src/pages/celebrity/CelebrityList.tsx` | 名人列表 emoji → Icon |
| `src/pages/learn/LearnList.tsx` / `LearnDetail.tsx` | 学习中心两页 emoji → Icon |
| `src/pages/me/Orders.tsx` / `Settings.tsx` | 订单/设置页 emoji → Icon/LockIcon |
| `src/pages/pricing/Pricing.tsx` | 定价页 emoji → Icon（与 C 同文件：emoji 属本文档、页头徽章属 C 文档） |

**新建组件**：

- `src/components/ui/Icon.tsx` —— 通用雪碧图引用组件（`<Icon name size className>`，stroke=currentColor 继承自 legacy `svg.icon` 样式，尺寸可选，aria-hidden 默认装饰性）；
- `src/components/ui/LockIcon.tsx` —— 内联 SVG 线性描边锁（viewBox 24、strokeWidth 1.7、圆角端点），`size` 默认 16；全站统一 🔒 替代物，与 icons.svg#lock 同造型；
- `public/assets/icons.svg` —— 新增 13 个线性 symbol（含 globe 等；本轮删除 compass/dice/flower 3 个死 symbol 后剩 50 个，净 +10）。

### 5. ChartChat.tsx 布局崩坏根因（上轮修复，本变更记录）

根因：本页早期 1:1 复刻旧项目 `ai-chat.html` 的 legacy 类名（`ai-shell` / `report-nav` / `conversation` / `message-stream` / `composer` 等），但其专属 CSS 未迁入原型——并且 `composer` / `quota-card` / `action-check` 与 legacy daily.css、dashboard.css 的同名类冲突（原型里 Daily 页的 `.composer`、Me 页的 `.quota-card` 样式被全局命中），导致 Chat 页整页单列堆叠、宽度失控。

修复：整体改为 Tailwind 工具类 + 令牌色实现，冲突类名全部加前缀：

- `composer` → `chat-composer`（`composer-top`/`composer-foot`/`composer-hint`/`composer-feedback`/`composer-footer`/`composer-tools`/`composer-tool` 同步）；
- `quota-card` → `chat-quota-card`；
- `action-checks` / `action-check` → `chat-action-checks` / `chat-action-check`；
- `ai-shell` 弃用，改语义化 Tailwind 布局。

**行为零改动**：此前批次 A 打磨的 19 条行为约定（流式生成、Ctrl/Cmd+Enter 发送、Esc 中断、智能滚底、导出 PDF tosat、附件回显、未读红点、额度真源等）全部原样保留，仅重建类名与宽度控制。

### 6. 其余组件层（上轮完成，本轮复核）

- `src/styles/legacy/components.css` —— `.btn-locked` 语义注释「配合组件内 🔒 图标」→「配合组件内 LockIcon 图标」（注释与实现同步，行为零改动）。

## 三、验收（全绿）

1. `npm run build`（tsc -b + vite build）零报错；chunk>500kB 为已有告警非本次引入。
2. emoji 残留扫描（PowerShell 匹配 U+1F000–U+1FAFF 非 BMP 字符，覆盖 src/components + src/pages 全部 tsx/ts）：**NO-EMOJI**，0 处彩色 emoji；几何符号（✓ 等）未在本范围。
3. 无头浏览器截图（dev server 1440x900，browse）：
   - `/chart/demo-001/fortune`：流年卡「AI 深度解读（会员）」与锁定区「解锁完整解读」均只 1 个 SVG（单锁，无双锁）——`js` 查询按钮 `querySelectorAll('svg').length === 1`；
   - `/daily`：「解锁会员查看 AI 增强版」按钮同样单锁；
   - 截图后 dev server 已停止清理。

## 四、与 C「用户端六页视觉细节打磨」的边界

- 同文件交集：Home / ChartDetail / ChartFortune / Daily / CelebrityDetail / Pricing。**emoji 替换与图标落位属本文档；布局、间距、页头结构属 C 文档**。C 文档已声明「emoji 一律未动」（Daily 部分），A1 对 C 的类名改动（hero-grid、btn-gold→btn 等）零触碰。
- 不存在语义冲突：双方均只动自己份内的行，交集文件内容互不覆盖。

## 评审痕迹

- 已评审：docs/评审/2026-08-22-用户端emoji清除与Chat布局修复-评审.md
- 结论：第 1 轮打回（留痕缺失、公共组件 emoji 漏清 + 双锁重影）→ 修复 → 复审通过。

## 五、上报主智能体的已知项（非本任务书范围，未动）

1. `src/pages/Me.tsx` / `Orders.tsx` 的 `.quota-card` 与 `src/pages/Daily.tsx` 的 `.composer` / `.action-check` 均为 legacy 1:1 复刻类名（有专属 CSS），与 Chat 页同名冲突的根治已于 ChartChat 侧加前缀完成；这三处legacy 类名保留未动（有样式命中，无崩坏）。若后续统一改名，属另一任务。
2. `evaluate`：mocks/chartDetail.ts 存在 `symbol: '☀'` 等字符串——属 mock 数据（盘面符号），非 UI emoji，未动；如需清理由老板拍板。
