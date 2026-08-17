# 变更记录：2026-08-16-补充长连接与DurableObjects方案

## 改动概述

老板指出 Pages 无法开 WebSocket 长连接后，补充 **Durable Objects（DO）** 作为 AI 实时通道：追问对话走 WebSocket 长连接（会话状态 + 流式中转 + 断线重连），单次生成仍走普通请求。

## 改了哪里

- 更新 `docs/架构/架构说明.md`：技术栈新增 DO；分层新增"实时通道层（realtime-gateway）"；模块清单新增 realtime-gateway 边界；数据流动新增追问对话的 WebSocket 流程；关键约定新增"长连接只归 DO、单次请求不开 DO（控成本）"。
- 新建决策记录 `docs/决策/2026-08-16-长连接与AI实时通道选型.md`：选项对比（纯 SSE / Worker+WS / DO+WS）、决策与成本约束。
- 更新 `docs/index.md` 索引（新增本变更与决策）。
- 更新 `docs/规范/UI与交互规范.md`：追问对话交互改为 WebSocket 流式 + 断线重连说明。

## 为什么改

老板指出：Cloudflare Pages 无法承载 WebSocket 长连接，长连接与 API 中转由 CF 的 Durable Objects 承担——这是架构方向的补充拍板，需要固化为文档。

## 影响范围

架构层面新增 realtime-gateway（DO）模块；追问对话前端需实现 WebSocket 客户端（心跳/重连）；会话落库需幂等；DO 按量计费需监控。不影响已定稿的需求总览功能范围。

## 验证情况

纯文档阶段，无机器检查可跑。人工核对：架构说明 / 决策记录 / UI 规范 / 索引四处一致。

## 关联

- 决策记录：docs/决策/2026-08-16-长连接与AI实时通道选型.md
- 会议记录：docs/会议/2026-08-16-项目启动与需求沟通.md
