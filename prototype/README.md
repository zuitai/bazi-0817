# 知命 Clarity · UI 原型

> 用途：让老板最快速度预览 11+ 页全铺 UI，所见即所得，可改可路由跳转。
> 边界：**与真实工程完全隔离**——不依赖 bazi-core、不依赖 D1、不依赖 Next.js，纯前端 mock。
> 状态：原型阶段，**不**纳入生产构建、不上线。

## 启动

```bash
cd prototype
npm install        # 已锁定版本，安装一次即可
npm run dev        # 启动 vite dev（http://localhost:5173）
npm run build      # 产出 dist/ 静态资源
npm run preview    # 本地预览构建产物
```

## 技术栈

- Vite + React 18 + TypeScript（严格模式）
- Tailwind CSS 3（设计令牌全部走 theme.extend，**禁止裸 hex**）
- React Router 6（createBrowserRouter）

## 设计令牌

色板 / 字号 / 间距 / 断点 / 圆角全部来自 `tailwind.config.js`，与
`docs/决策/2026-08-16-设计令牌草案方案.md` + `docs/规范/UI与交互规范.md §1` 严格对齐。

主色：宣纸米白 `#F7F3EA` · 墨色 `#2B2723` · 金色 `#A87F3D`（仅描边/背景）。

## 路由清单（24 个）

### 用户端（13）

| 路由 | 页面 |
|---|---|
| `/` | 首页（Hero + 6 大功能 + 名人/学习入口） |
| `/login` | 登录（Google + 邮箱验证码占位） |
| `/chart/new` | 创建命盘（生日/时辰 + 高级选项折叠） |
| `/chart/:id` | 盘面结果（四柱 / 十神 / 五行 / 大运 / 流年 / 规则快照） |
| `/chart/:id/report` | AI 分章报告（性格/事业/财运/感情/健康 + 依据卡片） |
| `/chart/:id/chat` | AI 追问对话（聊天 UI + 流式输出占位 + 额度） |
| `/chart/:id/fortune` | 大运流年（时间轴 + 8 步 + 12 流年） |
| `/compat` | 合盘对比（双人信息 + 雷达图 + AI 分析） |
| `/calendar` | 运势日历（月/周/年切换 + 吉平忌色点） |
| `/daily` | 每日指引（规则版免费 + AI 增强版会员锁） |
| `/me` | 我的空间（历史排盘 + 账号 + 会员） |
| `/learn` / `/learn/:slug` | 学习中心（列表 + 详情） |
| `/celebrity` / `/celebrity/:slug` | 名人命盘（列表 + 详情） |

### 管理端（11）

| 路由 | 页面 |
|---|---|
| `/admin/login` | 管理端登录（邮箱 + 密码 + 审计提示） |
| `/admin` | 数据看板（6 指标卡 + 30 天趋势） |
| `/admin/users` | 用户管理（列表 + 详情 + 封禁/删除二次确认） |
| `/admin/charts` | 排盘管理（所有用户排盘 + 规则筛选 + 导出） |
| `/admin/conversations` | 对话管理（用户/时间/模型筛选 + 详情） |
| `/admin/orders` | 订单与退款（退款二次确认 + 权益修正） |
| `/admin/ai-cost` | AI 用量与费用（按天/模型/用户 + 红色阈值线 + 告警） |
| `/admin/config` | 配置管理（模型/订阅/排盘默认规则/提示词模板 多 Tab） |
| `/admin/content` | 内容管理（学习中心文章 / 名人命盘 CRUD + 多语言 Tab） |
| `/admin/risk` | 风控（异常调用列表 + 手动限流） |
| `/admin/logs` | 日志查看（审计/操作/系统错误 三 Tab + 全中文筛选 + 中文导出表头） |

## 纪律

- **mock 数据**：全部在 `src/mocks/`，不接任何后端。
- **管理端铁律**：所有按钮/标签/状态/筛选/导出表头一律中文。
- **危险操作**：封禁/删除/退款走 `<ConfirmModal />` 二次确认 + 必填原因（写入审计）。
- **金色不作文字色**：仅描边/背景块。
- **趋势色点**：吉/平/忌 同时配中文文字标签（红绿色盲友好）。
- **代码注释**：中文 + 文件头说明。

## 不做的事（明确）

- 不接 D1 / bazi-core / 模型供应商
- 不写测试
- 不写真实交互逻辑（按钮只路由跳转或 toast）
- 不写 WebSocket（追问用 setInterval 模拟流式）
- 不写 SSR / Next.js
- 不写真实 OAuth / 支付 / 邮件
- 不写 ESLint / Prettier 配置（Vite 模板自带 TypeScript 严格模式）
- 不 git commit / push
