// ============================================================
// 文件作用：管理端用户管理 mock（列表 + 详情 + 状态）
// 使用方：  src/pages/admin/AdminUsers.tsx
// 对外暴露：adminUsers
// ============================================================

import type { AdminUserRow } from '../types/chart'

export const adminUsers: AdminUserRow[] = [
  { id: 'u-001', email: 'demo@bazi.local', nickname: '示例用户', membership: 'monthly', chartCount: 4, aiCallCount: 142, registeredAt: '2026-07-12', status: 'active' },
  { id: 'u-002', email: 'lily@hongkong.com', nickname: 'Lily', membership: 'yearly', chartCount: 8, aiCallCount: 320, registeredAt: '2026-06-04', status: 'active' },
  { id: 'u-003', email: 'kenji@tokyo.jp', nickname: '健二', membership: 'free', chartCount: 1, aiCallCount: 3, registeredAt: '2026-08-01', status: 'active' },
  { id: 'u-004', email: 'minho@seoul.kr', nickname: '민호', membership: 'monthly', chartCount: 2, aiCallCount: 88, registeredAt: '2026-07-22', status: 'active' },
  { id: 'u-005', email: 'spam@bot.net', nickname: 'spammer', membership: 'free', chartCount: 12, aiCallCount: 1024, registeredAt: '2026-08-10', status: 'banned' },
  { id: 'u-006', email: 'gone@oldmail.com', nickname: '已删', membership: 'free', chartCount: 0, aiCallCount: 0, registeredAt: '2026-05-01', status: 'deleted' },
]
