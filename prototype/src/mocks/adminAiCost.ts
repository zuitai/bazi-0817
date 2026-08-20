// ============================================================
// 文件作用：管理端 AI 用量与费用 mock（按天/模型/用户 维度 + 阈值）
// 使用方：  src/pages/admin/AdminAiCost.tsx
// 对外暴露：aiCostByDay、aiCostByModel、aiCostByUser、threshold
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

export const aiCostByModel = [
  { model: 'deepseek-chat', costCents: 18200, calls: 1240, avgCostCents: 14.7 },
  { model: 'openai-gpt-4o-mini', costCents: 4200, calls: 380, avgCostCents: 11.1 },
  { model: 'deepseek-reasoner', costCents: 1800, calls: 60, avgCostCents: 30.0 },
]

export const aiCostByUser = [
  { userEmail: 'spam@bot.net', costCents: 320, calls: 88 },
  { userEmail: 'demo@bazi.local', costCents: 24, calls: 6 },
  { userEmail: 'lily@hongkong.com', costCents: 1024, calls: 142 },
  { userEmail: 'minho@seoul.kr', costCents: 312, calls: 88 },
]

export const aiCostThreshold = {
  dailyCents: 6000,    // 红色阈值线
  monthlyCents: 150000,
  alertEmail: 'owner@bazi.local',
  status: '告警',
}
