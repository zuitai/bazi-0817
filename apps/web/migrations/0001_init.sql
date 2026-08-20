-- ============================================================
-- 文件作用：D1 初始库结构（完善 20 表一次建齐）
-- 使用方：  wrangler d1 migrations apply DB --local / 远程
-- 契约来源：docs/决策/2026-08-19-D1数据库表结构完善定稿.md
-- 说明：    时间均为 UTC ISO8601 文本；布尔为 INTEGER 0/1；金额为分+币种
-- ============================================================

PRAGMA foreign_keys = ON;

-- ------------------------------------------------------------
-- 1. users：用户主档（订阅字段仅为缓存视图）
-- ------------------------------------------------------------
CREATE TABLE users (
  id TEXT PRIMARY KEY NOT NULL,
  email TEXT NOT NULL,
  email_verified INTEGER NOT NULL DEFAULT 0,
  display_name TEXT,
  avatar_url TEXT,
  locale TEXT NOT NULL DEFAULT 'zh-Hans',
  timezone_id TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  ban_reason TEXT,
  subscription_tier TEXT NOT NULL DEFAULT 'free',
  subscription_expires_at TEXT,
  preferred_rules_json TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  last_login_at TEXT
);

CREATE UNIQUE INDEX ux_users_email ON users(email);
CREATE INDEX ix_users_status ON users(status);
CREATE INDEX ix_users_subscription_tier ON users(subscription_tier);
CREATE INDEX ix_users_created_at ON users(created_at);

-- ------------------------------------------------------------
-- 2. user_identities：多登录通道身份
-- ------------------------------------------------------------
CREATE TABLE user_identities (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  provider TEXT NOT NULL,
  provider_user_id TEXT NOT NULL,
  email_at_provider TEXT,
  profile_json TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE UNIQUE INDEX ux_user_identities_provider_uid
  ON user_identities(provider, provider_user_id);
CREATE INDEX ix_user_identities_user_id ON user_identities(user_id);

-- ------------------------------------------------------------
-- 3. sessions：用户登录会话（只存 token 哈希）
-- ------------------------------------------------------------
CREATE TABLE sessions (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  token_hash TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  revoked_at TEXT,
  ip TEXT,
  user_agent TEXT,
  created_at TEXT NOT NULL,
  last_seen_at TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE UNIQUE INDEX ux_sessions_token_hash ON sessions(token_hash);
CREATE INDEX ix_sessions_user_id ON sessions(user_id);
CREATE INDEX ix_sessions_expires_at ON sessions(expires_at);
CREATE INDEX ix_sessions_user_revoked ON sessions(user_id, revoked_at);

-- ------------------------------------------------------------
-- 4. auth_codes：邮箱验证码
-- ------------------------------------------------------------
CREATE TABLE auth_codes (
  id TEXT PRIMARY KEY NOT NULL,
  email TEXT NOT NULL,
  code_hash TEXT NOT NULL,
  purpose TEXT NOT NULL DEFAULT 'login',
  attempts INTEGER NOT NULL DEFAULT 0,
  max_attempts INTEGER NOT NULL DEFAULT 5,
  expires_at TEXT NOT NULL,
  consumed_at TEXT,
  ip TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX ix_auth_codes_email_purpose_created
  ON auth_codes(email, purpose, created_at DESC);
CREATE INDEX ix_auth_codes_expires_at ON auth_codes(expires_at);

-- ------------------------------------------------------------
-- 5. admins：管理员（独立于用户体系）
-- ------------------------------------------------------------
CREATE TABLE admins (
  id TEXT PRIMARY KEY NOT NULL,
  email TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin',
  status TEXT NOT NULL DEFAULT 'active',
  failed_login_count INTEGER NOT NULL DEFAULT 0,
  locked_until TEXT,
  last_login_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE UNIQUE INDEX ux_admins_email ON admins(email);
CREATE INDEX ix_admins_status ON admins(status);

-- ------------------------------------------------------------
-- 6. admin_sessions：管理员会话
-- ------------------------------------------------------------
CREATE TABLE admin_sessions (
  id TEXT PRIMARY KEY NOT NULL,
  admin_id TEXT NOT NULL,
  token_hash TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  revoked_at TEXT,
  ip TEXT,
  user_agent TEXT,
  created_at TEXT NOT NULL,
  last_seen_at TEXT,
  FOREIGN KEY (admin_id) REFERENCES admins(id)
);

CREATE UNIQUE INDEX ux_admin_sessions_token_hash ON admin_sessions(token_hash);
CREATE INDEX ix_admin_sessions_admin_id ON admin_sessions(admin_id);
CREATE INDEX ix_admin_sessions_expires_at ON admin_sessions(expires_at);

-- ------------------------------------------------------------
-- 7. charts：排盘记录（整包 JSON + 可筛规则列）
-- ------------------------------------------------------------
CREATE TABLE charts (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  title TEXT,
  core_version TEXT NOT NULL,
  schema_version TEXT NOT NULL,
  input_json TEXT NOT NULL,
  chart_json TEXT NOT NULL,
  rule_snapshot_json TEXT NOT NULL,
  zishi_type TEXT NOT NULL,
  year_boundary TEXT NOT NULL,
  month_boundary TEXT NOT NULL,
  xiyongshen_school TEXT NOT NULL,
  qiyun_school TEXT NOT NULL,
  day_master TEXT,
  solar_option INTEGER NOT NULL DEFAULT 0,
  birth_location_ref TEXT,
  is_approximation INTEGER NOT NULL DEFAULT 0,
  birth_time_local TEXT,
  timezone_id TEXT,
  ai_analyzed INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE INDEX ix_charts_user_created ON charts(user_id, created_at DESC);
CREATE INDEX ix_charts_rules ON charts(zishi_type, year_boundary, month_boundary);
CREATE INDEX ix_charts_xiyongshen_school ON charts(xiyongshen_school);
CREATE INDEX ix_charts_user_ai ON charts(user_id, ai_analyzed);
CREATE INDEX ix_charts_day_master ON charts(day_master);

-- ------------------------------------------------------------
-- 8. reports：AI 产出父记录
-- ------------------------------------------------------------
CREATE TABLE reports (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  chart_id TEXT,
  chart_id_b TEXT,
  type TEXT NOT NULL,
  title TEXT,
  language TEXT NOT NULL,
  model TEXT NOT NULL,
  school TEXT NOT NULL,
  text TEXT,
  summary_text TEXT,
  chapter1_text TEXT,
  cards_json TEXT,
  preview_json TEXT,
  do_session_id TEXT,
  status TEXT NOT NULL,
  error_code TEXT,
  error_message TEXT,
  credits_used INTEGER NOT NULL DEFAULT 0,
  cost_cents INTEGER NOT NULL DEFAULT 0,
  cost_currency TEXT NOT NULL DEFAULT 'USD',
  token_input INTEGER,
  token_output INTEGER,
  idempotency_key TEXT,
  parent_report_id TEXT,
  meta_json TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  completed_at TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (chart_id) REFERENCES charts(id),
  FOREIGN KEY (chart_id_b) REFERENCES charts(id)
);

CREATE UNIQUE INDEX ux_reports_idempotency_key ON reports(idempotency_key);
CREATE INDEX ix_reports_user_created ON reports(user_id, created_at DESC);
CREATE INDEX ix_reports_type ON reports(type);
CREATE INDEX ix_reports_model ON reports(model);
CREATE INDEX ix_reports_chart_id ON reports(chart_id);
CREATE INDEX ix_reports_chart_id_b ON reports(chart_id_b);
CREATE INDEX ix_reports_status ON reports(status);
CREATE INDEX ix_reports_do_session_id ON reports(do_session_id);
CREATE INDEX ix_reports_parent_report_id ON reports(parent_report_id);

-- ------------------------------------------------------------
-- 9. report_messages：追问多轮（逐条幂等）
-- ------------------------------------------------------------
CREATE TABLE report_messages (
  id TEXT PRIMARY KEY NOT NULL,
  report_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  role TEXT NOT NULL,
  seq INTEGER NOT NULL,
  content TEXT NOT NULL,
  cards_json TEXT,
  model TEXT,
  status TEXT NOT NULL DEFAULT 'complete',
  credits_used INTEGER NOT NULL DEFAULT 0,
  cost_cents INTEGER NOT NULL DEFAULT 0,
  token_input INTEGER,
  token_output INTEGER,
  idempotency_key TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (report_id) REFERENCES reports(id),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE UNIQUE INDEX ux_report_messages_report_seq ON report_messages(report_id, seq);
CREATE UNIQUE INDEX ux_report_messages_idempotency_key ON report_messages(idempotency_key);
CREATE INDEX ix_report_messages_user_created ON report_messages(user_id, created_at DESC);
CREATE INDEX ix_report_messages_report_id ON report_messages(report_id);

-- ------------------------------------------------------------
-- 10. orders：支付订单（可匿名化，账务保留）
-- ------------------------------------------------------------
CREATE TABLE orders (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT,
  user_id_hash TEXT,
  anonymized_at TEXT,
  plan TEXT NOT NULL,
  amount_cents INTEGER NOT NULL,
  currency TEXT NOT NULL,
  status TEXT NOT NULL,
  provider TEXT NOT NULL,
  provider_event_id TEXT,
  provider_session_id TEXT,
  provider_payment_intent_id TEXT,
  provider_subscription_id TEXT,
  provider_customer_id TEXT,
  period_start TEXT,
  period_end TEXT,
  paid_at TEXT,
  refunded_at TEXT,
  refund_reason TEXT,
  meta_json TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE UNIQUE INDEX ux_orders_provider_event_id ON orders(provider_event_id);
CREATE INDEX ix_orders_user_created ON orders(user_id, created_at DESC);
CREATE INDEX ix_orders_status ON orders(status);
CREATE INDEX ix_orders_provider_subscription_id ON orders(provider_subscription_id);
CREATE INDEX ix_orders_provider_customer_id ON orders(provider_customer_id);

-- ------------------------------------------------------------
-- 11. subscriptions：订阅真相源
-- ------------------------------------------------------------
CREATE TABLE subscriptions (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  plan TEXT NOT NULL,
  status TEXT NOT NULL,
  provider TEXT NOT NULL,
  provider_subscription_id TEXT,
  source_order_id TEXT,
  current_period_start TEXT,
  current_period_end TEXT,
  cancel_at_period_end INTEGER NOT NULL DEFAULT 0,
  cancelled_at TEXT,
  meta_json TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE UNIQUE INDEX ux_subscriptions_provider_sub_id
  ON subscriptions(provider_subscription_id);
CREATE INDEX ix_subscriptions_user_status ON subscriptions(user_id, status);
CREATE INDEX ix_subscriptions_period_end ON subscriptions(current_period_end);

-- ------------------------------------------------------------
-- 12. payment_customers：用户与通道 customer 映射
-- ------------------------------------------------------------
CREATE TABLE payment_customers (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  provider TEXT NOT NULL,
  provider_customer_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE UNIQUE INDEX ux_payment_customers_provider_cid
  ON payment_customers(provider, provider_customer_id);
CREATE UNIQUE INDEX ux_payment_customers_user_provider
  ON payment_customers(user_id, provider);

-- ------------------------------------------------------------
-- 13. webhook_events：支付回调原始事件
-- ------------------------------------------------------------
CREATE TABLE webhook_events (
  id TEXT PRIMARY KEY NOT NULL,
  provider TEXT NOT NULL,
  provider_event_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  signature_valid INTEGER NOT NULL DEFAULT 0,
  process_status TEXT NOT NULL,
  process_error TEXT,
  related_order_id TEXT,
  related_user_id TEXT,
  received_at TEXT NOT NULL,
  processed_at TEXT
);

CREATE UNIQUE INDEX ux_webhook_events_provider_eid
  ON webhook_events(provider, provider_event_id);
CREATE INDEX ix_webhook_events_process_status ON webhook_events(process_status);
CREATE INDEX ix_webhook_events_received_at ON webhook_events(received_at);

-- ------------------------------------------------------------
-- 14. quota_ledger：额度/费用流水
-- ------------------------------------------------------------
CREATE TABLE quota_ledger (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  type TEXT NOT NULL,
  item TEXT NOT NULL,
  delta INTEGER NOT NULL,
  balance_after INTEGER,
  cost_cents INTEGER NOT NULL DEFAULT 0,
  cost_currency TEXT NOT NULL DEFAULT 'USD',
  model TEXT,
  report_id TEXT,
  report_message_id TEXT,
  order_id TEXT,
  period TEXT NOT NULL,
  day TEXT,
  idempotency_key TEXT,
  reason TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE UNIQUE INDEX ux_quota_ledger_idempotency_key ON quota_ledger(idempotency_key);
CREATE INDEX ix_quota_ledger_user_period ON quota_ledger(user_id, period);
CREATE INDEX ix_quota_ledger_user_day ON quota_ledger(user_id, day);
CREATE INDEX ix_quota_ledger_report_id ON quota_ledger(report_id);
CREATE INDEX ix_quota_ledger_user_item_period ON quota_ledger(user_id, item, period);
CREATE INDEX ix_quota_ledger_type ON quota_ledger(type);

-- ------------------------------------------------------------
-- 15. quota_balances：额度余额快照
-- ------------------------------------------------------------
CREATE TABLE quota_balances (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  item TEXT NOT NULL,
  period TEXT NOT NULL,
  balance INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE UNIQUE INDEX ux_quota_balances_user_item_period
  ON quota_balances(user_id, item, period);
CREATE INDEX ix_quota_balances_user_id ON quota_balances(user_id);

-- ------------------------------------------------------------
-- 16. contents：学习文章 + 名人（名人自带实算盘）
-- ------------------------------------------------------------
CREATE TABLE contents (
  id TEXT PRIMARY KEY NOT NULL,
  content_type TEXT NOT NULL,
  slug TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft',
  title_i18n TEXT NOT NULL,
  body_i18n TEXT,
  summary_i18n TEXT,
  subject TEXT,
  sort_order INTEGER,
  member_only INTEGER NOT NULL DEFAULT 0,
  custom_fields_json TEXT,
  chart_json TEXT,
  chart_input_json TEXT,
  core_version TEXT,
  verified_by_core INTEGER NOT NULL DEFAULT 0,
  languages_json TEXT NOT NULL,
  created_by TEXT,
  published_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE UNIQUE INDEX ux_contents_slug ON contents(slug);
CREATE INDEX ix_contents_type_status ON contents(content_type, status);
CREATE INDEX ix_contents_member_only ON contents(member_only);

-- ------------------------------------------------------------
-- 17. site_configs：站点配置
-- ------------------------------------------------------------
CREATE TABLE site_configs (
  id TEXT PRIMARY KEY NOT NULL,
  config_key TEXT NOT NULL,
  config_value TEXT NOT NULL,
  description TEXT,
  updated_by TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE UNIQUE INDEX ux_site_configs_key ON site_configs(config_key);

-- ------------------------------------------------------------
-- 18. audit_logs：审计（应用层只允许 INSERT）
-- ------------------------------------------------------------
CREATE TABLE audit_logs (
  id TEXT PRIMARY KEY NOT NULL,
  actor_type TEXT NOT NULL,
  actor_id TEXT,
  action TEXT NOT NULL,
  action_zh TEXT NOT NULL,
  object_type TEXT NOT NULL,
  object_id TEXT,
  object_summary TEXT,
  before_json TEXT,
  after_json TEXT,
  reason TEXT,
  ip TEXT,
  request_id TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX ix_audit_logs_created_at ON audit_logs(created_at DESC);
CREATE INDEX ix_audit_logs_action ON audit_logs(action);
CREATE INDEX ix_audit_logs_object ON audit_logs(object_type, object_id);
CREATE INDEX ix_audit_logs_actor_id ON audit_logs(actor_id);

-- ------------------------------------------------------------
-- 19. system_logs：系统/错误日志（管理端中文展示）
-- ------------------------------------------------------------
CREATE TABLE system_logs (
  id TEXT PRIMARY KEY NOT NULL,
  level TEXT NOT NULL,
  kind TEXT NOT NULL,
  message_zh TEXT NOT NULL,
  detail_json TEXT,
  request_id TEXT,
  user_id TEXT,
  admin_id TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX ix_system_logs_level_created ON system_logs(level, created_at DESC);
CREATE INDEX ix_system_logs_kind_created ON system_logs(kind, created_at DESC);
CREATE INDEX ix_system_logs_request_id ON system_logs(request_id);

-- ------------------------------------------------------------
-- 20. risk_flags：风控标记与手动限流
-- ------------------------------------------------------------
CREATE TABLE risk_flags (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT,
  scope TEXT NOT NULL,
  flag_type TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'medium',
  status TEXT NOT NULL DEFAULT 'open',
  detail_json TEXT,
  rate_limit_json TEXT,
  created_by TEXT,
  resolved_at TEXT,
  expires_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE INDEX ix_risk_flags_status_created ON risk_flags(status, created_at DESC);
CREATE INDEX ix_risk_flags_user_id ON risk_flags(user_id);
CREATE INDEX ix_risk_flags_flag_type ON risk_flags(flag_type);
