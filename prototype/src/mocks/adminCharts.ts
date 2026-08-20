// ============================================================
// 文件作用：管理端排盘管理 mock（所有用户排盘记录）
// 使用方：  src/pages/admin/AdminCharts.tsx
// 对外暴露：adminCharts
// ============================================================

import type { AdminChartRow } from '../types/chart'

export const adminCharts: AdminChartRow[] = [
  { id: 'demo-001', ownerEmail: 'demo@bazi.local', ownerName: '示例用户', createdAt: '2026-08-15 14:32', rules: { ziShi: 'yezishi', nianJie: 'lichun', yueJie: 'jieqi', trueSolarTime: true }, xiYongShenSchool: '扶抑法', dayMaster: '甲' },
  { id: 'demo-002', ownerEmail: 'demo@bazi.local', ownerName: '示例伙伴', createdAt: '2026-08-17 10:11', rules: { ziShi: 'yezishi', nianJie: 'lichun', yueJie: 'jieqi', trueSolarTime: false }, xiYongShenSchool: '调候法', dayMaster: '乙' },
  { id: 'c-u002-1', ownerEmail: 'lily@hongkong.com', ownerName: 'Lily', createdAt: '2026-08-18 09:21', rules: { ziShi: 'chuantong', nianJie: 'chunjie', yueJie: 'jieqi', trueSolarTime: false }, xiYongShenSchool: '综合派', dayMaster: '丙' },
  { id: 'c-u003-1', ownerEmail: 'kenji@tokyo.jp', ownerName: '健二', createdAt: '2026-08-01 20:11', rules: { ziShi: 'yezishi', nianJie: 'lichun', yueJie: 'jieqi', trueSolarTime: false }, xiYongShenSchool: '扶抑法', dayMaster: '壬' },
  { id: 'c-u005-1', ownerEmail: 'spam@bot.net', ownerName: 'spammer', createdAt: '2026-08-12 01:33', rules: { ziShi: 'yezishi', nianJie: 'lichun', yueJie: 'jieqi', trueSolarTime: false }, xiYongShenSchool: '扶抑法', dayMaster: '庚' },
]
