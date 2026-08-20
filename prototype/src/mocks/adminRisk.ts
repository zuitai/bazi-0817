// ============================================================
// 文件作用：管理端风控 mock（异常调用列表）
// 使用方：  src/pages/admin/AdminRisk.tsx
// 对外暴露：adminRisks
// ============================================================

export const adminRisks = [
  { id: 'r-001', userEmail: 'spam@bot.net', type: '同账号高频', detail: '10 分钟内调用 88 次 AI 对话', level: '高', detectedAt: '2026-08-19 03:18', action: '已自动限流' },
  { id: 'r-002', userEmail: 'demo@bazi.local', type: 'IP 异常', detail: 'IP 在 1 小时内跨 3 国家登录', level: '中', detectedAt: '2026-08-19 10:42', action: '待人工确认' },
  { id: 'r-003', userEmail: 'lily@hongkong.com', type: '额度耗尽', detail: '本月追问额度提前用完', level: '低', detectedAt: '2026-08-19 12:00', action: '已发引导升级' },
  { id: 'r-004', userEmail: 'minho@seoul.kr', type: 'AI 输出异常', detail: '多次触发「绝对化措辞」规则', level: '中', detectedAt: '2026-08-19 13:11', action: '已加白名单过滤' },
]
