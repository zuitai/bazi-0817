// ============================================================
// 文件作用：我的空间 mock（用户信息 + 历史排盘列表 + 会员状态）
// 使用方：  src/pages/Me.tsx
// 对外暴露：meUser、meChartHistory
// ============================================================

import type { UserInfo } from '../types/chart'

export const meUser: UserInfo = {
  id: 'u-001',
  nickname: '示例用户',
  email: 'demo@bazi.local',
  membership: 'monthly',
  membershipExpireAt: '2026-09-15',
  remainingChatQuota: 18,
  avatarColor: '#A87F3D',
}

export const meChartHistory = [
  { id: 'demo-001', name: '示例盘', date: '1990-06-15', createdAt: '2026-08-15' },
  { id: 'demo-002', name: '示例伙伴', date: '1992-09-08', createdAt: '2026-08-17' },
  { id: 'demo-003', name: '旧盘 1', date: '1988-03-22', createdAt: '2026-07-30' },
  { id: 'demo-004', name: '旧盘 2', date: '1995-11-04', createdAt: '2026-07-12' },
]
