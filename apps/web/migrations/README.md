// ============================================================
// 文件作用：D1 数据库迁移目录说明
// 使用方：  wrangler d1 migrations apply
// 对外暴露：SQL 迁移文件（完善 20 表，契约见 docs/决策/2026-08-19-D1数据库表结构完善定稿.md）
// ============================================================

# D1 migrations

## 契约真源

- **现行**：`docs/决策/2026-08-19-D1数据库表结构完善定稿.md`（20 张表）
- 历史：`docs/决策/2026-08-16-D1数据库表结构方案.md`（旧 9 表草案，已由上者取代）

## 文件

| 文件 | 说明 |
|---|---|
| `0001_init.sql` | 空库一次性建齐 20 张表 + 索引/唯一约束 |

## 常用命令（在 apps/web 目录）

```bash
# 本地
npx wrangler d1 migrations apply bazi-db --local

# 远程（生产/预发，需确认）
npx wrangler d1 migrations apply bazi-db --remote
```

## 约定

- 新变更只追加 `0002_*.sql` 等文件，禁止改写已 apply 的历史迁移。
- 表/列 snake_case；主键 TEXT；时间 UTC ISO8601 文本；金额分+币种。
- 审计表 `audit_logs` 应用层只 INSERT。
- 多语言 JSON 键名：`zh-Hans` / `zh-Hant` / `en` / `ja` / `ko`。
