// ============================================================
// 文件作用：管理端订单与退款 mock
// 使用方：  src/pages/admin/AdminOrders.tsx
// 对外暴露：adminOrders
// ============================================================

import type { AdminOrderRow } from '../types/chart'

export const adminOrders: AdminOrderRow[] = [
  // 金额口径（2026-08-21 拍板）：月订阅 ¥39（3900 分）/ 年订阅 ¥328（32800 分），与用户端一致；
  // kenji 为日本用户，按当地合理价 980 円结算（不再与他国 CNY 同数字）
  { id: 'ord-001', ownerEmail: 'demo@bazi.local', amountCents: 3900, currency: 'CNY', plan: 'monthly', status: 'paid', createdAt: '2026-08-15 14:31' },
  { id: 'ord-002', ownerEmail: 'lily@hongkong.com', amountCents: 32800, currency: 'CNY', plan: 'yearly', status: 'paid', createdAt: '2026-06-04 10:22' },
  { id: 'ord-003', ownerEmail: 'minho@seoul.kr', amountCents: 3900, currency: 'CNY', plan: 'monthly', status: 'pending', createdAt: '2026-08-19 11:18' },
  { id: 'ord-004', ownerEmail: 'gone@oldmail.com', amountCents: 3900, currency: 'CNY', plan: 'monthly', status: 'refunded', createdAt: '2026-05-01 09:00', refundedAt: '2026-05-03 16:42' },
  { id: 'ord-005', ownerEmail: 'kenji@tokyo.jp', amountCents: 98000, currency: 'JPY', plan: 'monthly', status: 'failed', createdAt: '2026-08-19 03:44' },
]
