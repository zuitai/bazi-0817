// ============================================================
// 文件作用：用户视角「订单与额度」页 mock（几笔订单 + 月度额度元数据）
// 使用方：  src/pages/me/Orders.tsx
// 对外暴露：MeOrder、meOrders、meQuotaMeta
// 纪律：    页面不散硬编码订单/key，统一从这里的 const 取；金额用数字、金额文案由组件格式化展示
// ============================================================

// 订单号：一眼可读、带年份与顺序；status 对应徽章语义（paid=已支付 / pending=进行中 / refunded=已退款）
export interface MeOrder {
  id: string          // 订单号
  date: string        // 下单日期（ISO）
  item: string        // 项目（套餐/升级）
  amount: number      // 金额（元）
  status: 'paid' | 'pending' | 'refunded'
  detail: string      // 展开后的补充说明
}

export const meOrders: MeOrder[] = [
  { id: 'ZM20260815082301', date: '2026-08-15', item: '月度会员套餐', amount: 39, status: 'paid', detail: '开通 1 个月居所会员，有效期至 2026-09-15，含 20 次 AI 追问。' },
  { id: 'ZM20260724100312', date: '2026-07-24', item: '开通月度会员', amount: 39, status: 'paid', detail: '续订 1 个月居所会员，有效期至 2026-07-24 之后的 30 天，含 20 次追问额度。' },
  { id: 'ZM20260701061542', date: '2026-07-01', item: '月度会员套餐', amount: 39, status: 'paid', detail: '上月月度会员，有效期至 2026-08-01。' },
  { id: 'ZM20260724091018', date: '2026-07-24', item: '追问额度加购', amount: 20, status: 'pending', detail: '加购 10 次追问额度，订单处理中，稍后自动到账。' },
  { id: 'ZM20260520234109', date: '2026-05-20', item: '季度会员套餐', amount: 99, status: 'refunded', detail: '因活动改期，按你申请已退款 99 元，退款原路返回。' },
]

// 月度追问额度：总额 / 剩余（已用 = 总额 - 剩余），重置日
export const meQuotaMeta = {
  total: 20,
  remaining: 18,        // 与 me.ts 的 remainingChatQuota 对齐
  resetDay: '2026-09-01', // 每月 1 日重置
}