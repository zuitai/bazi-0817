# 变更：更新 wrangler 并重新登录 Cloudflare

- 日期：2026-08-19
- 类型：环境/工具变更（非代码改动）

## 背景

老板询问：CF 命令行工具是否已初始化、能否更新。核实结果：

- 本机已全局安装 wrangler，但版本落后（4.48.0 → 最新 4.124.0）；
- 项目内没有任何 CF 配置文件（wrangler.toml / .dev.vars 等），且应用骨架尚未搭建，故 CF 初始化（wrangler init / D1 创建 / Pages 部署）尚未做过；
- wrangler 登录凭证（刷新令牌）已过期失效，处于未登录状态。

## 本次操作

1. `npm install -g wrangler@latest`：全局更新至 **4.124.0**（14 秒完成）。
2. `wrangler login`：浏览器 OAuth 授权成功。

## 结果

- wrangler 版本：4.124.0
- 登录账号：situtianjiao@gmail.com（Situtianjiao@gmail.com's Account）
- Account ID：`d3cd1e274266c04e905fd205b4786ad3`
- 凭证位置：`C:\Users\13344\.wrangler\config\default.toml`
- 已授权权限：workers / pages / d1 / kv / ai / queues / pipelines / secrets_store 等写入权限

## 影响与后续

- 后续搭建应用骨架时，可直接用新版 wrangler 执行初始化（`wrangler init`）、创建 D1、部署 CF Pages 预览环境。
- 项目内的 CF 初始化仍未做——这是预期中的，等代码骨架阶段再处理（对应"代码骨架搭建时验证：本地 dev 可跑、构建通过、部署到 CF Pages 预览环境成功"的验收项）。
