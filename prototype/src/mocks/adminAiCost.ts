// ============================================================
// 文件作用：管理端 AI 用量与费用 mock（按天/模型/用户 维度 + 阈值）
// 使用方：  src/pages/admin/AdminAiCost.tsx
// 对外暴露：aiCostByDay、aiCostByModel、aiCostByUser、aiCostThreshold
// 口径：    三个维度同讲一个故事——近 7 天总费用 38300 分（383 元）、总调用 1680 次；
//           按模型合计 = 按天合计；按用户为 Top 5 截断（合计 29640 分 ≈ 77%，余为长尾用户）；
//           用户调用次数与 mocks/adminUsers.ts 的 aiCallCount 严格一致（lily=320、demo=142）
// ============================================================

export const aiCostByDay = [
  { day: '08-13', costCents: 4200 },
  { day: '08-14', costCents: 4800 },
  { day: '08-15', costCents: 5100 },
  { day: '08-16', costCents: 5300 },
  { day: '08-17', costCents: 5600 },
  { day: '08-18', costCents: 6200 },
  { day: '08-19', costCents: 7100 }, // 当前
]

// 合计：calls 1680 次、costCents 38300 分（与 aiCostByDay 合计一致）
export const aiCostByModel = [
  { model: 'deepseek-chat', costCents: 28900, calls: 1240, avgCostCents: 23.3 },
  { model: 'openai-gpt-4o-mini', costCents: 7200, calls: 380, avgCostCents: 18.9 },
  { model: 'deepseek-reasoner', costCents: 2200, calls: 60, avgCostCents: 36.7 },
]

// Top 5 截断：合计 29640 分（约占总量 77%），其余为长尾用户；次数对齐 adminUsers
export const aiCostByUser = [
  { userEmail: 'lily@hongkong.com', costCents: 12800, calls: 320 },
  { userEmail: 'spam@bot.net', costCents: 10560, calls: 88 },
  { userEmail: 'demo@bazi.local', costCents: 3550, calls: 142 },
  { userEmail: 'minho@seoul.kr', costCents: 2640, calls: 88 },
  { userEmail: 'kenji@tokyo.jp', costCents: 90, calls: 3 },
]

export const aiCostThreshold = {
  dailyCents: 6000,    // 红色阈值线
  monthlyCents: 150000,
  alertEmail: 'owner@bazi.local',
  status: '告警',
}
