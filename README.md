# 八字 + AI —— 在线排盘与 AI 命理解读

> 一句话定位：部署在 Cloudflare、全球可访问的八字命理 Web 平台——排盘 + AI 分章解读 / 追问 / 大运流年 / 合盘 / 喜用神运势日历 / 每日指引 + 学习中心 + 名人命盘；支持简繁英日韩五语言；强制登录、云端保存历史；AI 内容为会员订阅制。

---

## 快速开始

（代码骨架尚未搭建，本段待项目初始化后填写：装依赖 → 跑起本地 dev → 跑测试的步骤，一两分钟能跑通为准。）

## 技术栈

- Next.js（React，App Router）+ TypeScript（严格模式）
- Cloudflare Pages（全球 CDN）+ Pages Functions + D1（SQLite）
- 登录：Google OAuth + 邮箱验证码
- AI：OpenAI 兼容多模型封装（DeepSeek 主 + 备用），可插拔切换
- 国际化：简 / 繁 / 英 / 日 / 韩
- 排盘历法：tyme4ts（节气 / 农历 / 干支，锁定版本 vendor）
- 测试：Vitest（排盘核心逻辑必测）

## 文档地图

- 给 AI 的宪法：AGENTS.md
- 需求总览：docs/需求/需求总览.md
- 架构说明：docs/架构/架构说明.md
- 全局文档索引：docs/index.md
