# services 目录

本项目业务服务层（对应 docs/架构/架构说明.md 分层中的业务/能力层）。

| 目录 | 对应服务 | 职责 |
|---|---|---|
| account/ | account-service | 登录（Google OAuth/邮箱验证码）、会话、历史读写、内容 gating |
| ai/ | ai-service | 提示词组装、多模型路由、权益校验、额度扣减与费用上限 |
| payment/ | payment-service | 定价、订单、支付回调 webhook（幂等）、权益发放 |
| admin/ | admin-service | 管理动作、审计日志、配置/内容 CRUD、AI 用量统计 |

各服务在 v1 阶段以目录组的形式维护（不拆独立包），子目录内维护各自类型、逻辑与测试。
