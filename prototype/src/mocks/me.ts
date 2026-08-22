// ============================================================
// 文件作用：我的空间 mock（用户信息 + 历史排盘列表 + 会员状态）
// 使用方：  src/pages/Me.tsx、me/Orders.tsx、me/Settings.tsx、pricing/Pricing.tsx
// 对外暴露：meUser、meChartHistory
// 口径：    演示用户统一为「林遥」（与首页回归条带同一身份）；
//           会员为年度会员、有效期 2027-07-24（2026-08-21 拍板，全站统一）
// ============================================================

import type { UserInfo } from '../types/chart'

export const meUser: UserInfo = {
  id: 'u-001',
  nickname: '林遥',
  email: 'demo@bazi.local',
  membership: 'yearly',
  membershipExpireAt: '2027-07-24',
  remainingChatQuota: 18,
  avatarColor: '#A87F3D',
}

export const meChartHistory = [
  { id: 'demo-001', name: '示例盘', date: '1990-06-15', createdAt: '2026-08-15' },
  { id: 'demo-002', name: '示例伙伴', date: '1992-10-06', createdAt: '2026-08-17' },
  { id: 'demo-003', name: '旧盘 1', date: '1988-03-22', createdAt: '2026-07-30' },
  { id: 'demo-004', name: '旧盘 2', date: '1995-11-04', createdAt: '2026-07-12' },
]
