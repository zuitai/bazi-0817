// ============================================================
// 文件作用：管理端日志查看 mock（审计/操作/系统错误 三 Tab）
// 使用方：  src/pages/admin/AdminLogs.tsx
// 对外暴露：adminLogs
// 注：所有动作/对象/结果均为中文，UI 规范 §7 铁律
// ============================================================

import type { AdminLogRow } from '../types/chart'

export const adminLogs: AdminLogRow[] = [
  { id: 'log-001', timestamp: '2026-08-19 14:42', operator: 'owner@bazi.local', action: '封禁用户', target: '用户 spam@bot.net', result: '成功', detail: '原因：高频异常调用，已自动限流升级为封禁 7 天。', category: '审计' },
  { id: 'log-002', timestamp: '2026-08-19 14:30', operator: 'owner@bazi.local', action: '查看排盘', target: '盘面 demo-001（用户 demo@bazi.local）', result: '成功', detail: '敏感数据查看已记审计。', category: '审计' },
  { id: 'log-003', timestamp: '2026-08-19 14:25', operator: 'owner@bazi.local', action: '调整订阅定价', target: '月订阅：3900 分', result: '成功', detail: '降价：旧值 4900 分，新值 3900 分（对齐最终定价口径 ¥39/月）。', category: '操作' },
  { id: 'log-004', timestamp: '2026-08-19 14:01', operator: 'owner@bazi.local', action: '退款', target: '订单 ord-004（用户 gone@oldmail.com）', result: '成功', detail: '退款金额 3900 分，权益已撤销。', category: '操作' },
  { id: 'log-005', timestamp: '2026-08-19 13:42', operator: 'owner@bazi.local', action: '查看 AI 对话', target: '会话 cv-005（用户 spam@bot.net）', result: '成功', detail: '敏感数据查看已记审计。', category: '审计' },
  { id: 'log-006', timestamp: '2026-08-19 13:11', operator: 'system', action: 'AI 调用失败', target: '会话 cv-005 第 88 次调用', result: '告警', detail: '上游模型供应商返回 503，已自动重试 1 次后失败；未扣额度。', category: '系统错误' },
  { id: 'log-007', timestamp: '2026-08-19 12:01', operator: 'owner@bazi.local', action: '内容发布', target: '文章 shensha（五语言全填）', result: '成功', detail: '发布前校验通过；多语言字段齐全。', category: '操作' },
  { id: 'log-008', timestamp: '2026-08-19 10:11', operator: 'owner@bazi.local', action: '登录', target: '管理员 owner@bazi.local', result: '成功', detail: 'IP 摘要：1.2.3.4；UA：Chrome/124。', category: '审计' },
  { id: 'log-009', timestamp: '2026-08-19 09:00', operator: 'system', action: '额度发放', target: '订阅 ord-002 续期', result: '成功', detail: '年订阅续费 12 个月，已写入额度流水。', category: '操作' },
  { id: 'log-010', timestamp: '2026-08-19 03:33', operator: 'system', action: '风控告警', target: '用户 spam@bot.net', result: '告警', detail: '同账号高频识别触发；已自动限流并通知管理员。', category: '系统错误' },
]
