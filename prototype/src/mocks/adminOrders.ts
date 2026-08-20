// ============================================================
// 文件作用：管理端订单与退款 mock
// 使用方：  src/pages/admin/AdminOrders.tsx
// 对外暴露：adminOrders
// ============================================================

import type { AdminOrderRow } from '../types/chart'

export const adminOrders: AdminOrderRow[] = [
  { id: 'ord-001', ownerEmail: 'demo@bazi.local', amountCents: 4900, currency: 'CNY', plan: 'monthly', status: 'paid', createdAt: '2026-08-15 14:31' },
  { id: 'ord-002', ownerEmail: 'lily@hongkong.com', amountCents: 49900, currency: 'CNY', plan: 'yearly', status: 'paid', createdAt: '2026-06-04 10:22' },
  { id: 'ord-003', ownerEmail: 'minho@seoul.kr', amountCents: 4900, currency: 'CNY', plan: 'monthly', status: 'pending', createdAt: '2026-08-19 11:18' },
  { id: 'ord-004', ownerEmail: 'gone@oldmail.com', amountCents: 4900, currency: 'CNY', plan: 'monthly', status: 'refunded', createdAt: '2026-05-01 09:00', refundedAt: '2026-05-03 16:42' },
  { id: 'ord-005', ownerEmail: 'kenji@tokyo.jp', amountCents: 4900, currency: 'JPY', plan: 'monthly', status: 'failed', createdAt: '2026-08-19 03:44' },
]
