// ============================================================
// 文件作用：管理端订单与退款（订单查询 + 退款二次确认 + 权益修正）
// 使用方：  路由 /admin/orders
// 对外暴露：<AdminOrders>
// 纪律：    全中文；列表 paper-card；退款按钮红色（与状态色一致）；
//           操作列按状态收敛——仅已支付单提供「退款 / 权益修正」，其余状态显示"—"；
//           退款 / 权益修正均为危险操作，走 ConfirmModal + 必填原因写入审计
// ============================================================

import { useMemo, useState } from 'react'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Input, Select } from '../../components/ui/Input'
import { ConfirmModal } from '../../components/ui/ConfirmModal'
import { toast } from '../../components/ui/Toast'
import { adminOrders } from '../../mocks/adminOrders'

const statusLabel = { paid: '已支付', pending: '待支付', refunded: '已退款', failed: '支付失败' } as const
const statusTone = { paid: 'good-soft', pending: 'warn', refunded: 'neutral', failed: 'bad-soft' } as const
const planLabel = { monthly: '月订阅', yearly: '年订阅' } as const

/** 危险动作弹窗状态：退款 / 权益修正 */
interface OrderAction {
  type: 'refund' | 'adjust'
  orderId: string
}

export function AdminOrders() {
  const [action, setAction] = useState<OrderAction | null>(null)
  // 搜索 + 状态筛选（前端过滤）
  const [keyword, setKeyword] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  // 关键词匹配订单号或用户邮箱
  const filtered = useMemo(() => {
    const kw = keyword.trim().toLowerCase()
    return adminOrders.filter((o) => {
      if (kw && !o.id.toLowerCase().includes(kw) && !o.ownerEmail.toLowerCase().includes(kw)) return false
      if (statusFilter !== 'all' && o.status !== statusFilter) return false
      return true
    })
  }, [keyword, statusFilter])

  const target = adminOrders.find((o) => o.id === action?.orderId)

  return (
    <div>
      <h1 className="page-title text-ink mb-1">订单与退款</h1>
      <p className="text-base text-ink-secondary mb-5">订单查询、退款（人工确认后操作）、权益修正</p>

      <Card bordered padding="md">
        <div className="section-heading mb-3">
          <h2 className="section-title">订单列表</h2>
          <Button variant="ghost" size="sm" onClick={() => toast.info('导出功能接入后端后可用（原型占位）')}>导出 CSV</Button>
        </div>
        {/* 搜索 + 状态筛选 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
          <Input
            label="搜索"
            placeholder="订单号 / 用户邮箱"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            aria-label="搜索订单（订单号或用户邮箱）"
          />
          <Select
            label="状态"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: 'all', label: '全部' },
              { value: 'paid', label: '已支付' },
              { value: 'pending', label: '待支付' },
              { value: 'refunded', label: '已退款' },
              { value: 'failed', label: '支付失败' },
            ]}
          />
        </div>
        <table className="w-full text-base">
          <thead>
            <tr className="text-left border-b border-line-soft">
              <th className="py-2 text-2xs text-ink-secondary">订单 ID</th>
              <th className="py-2 text-2xs text-ink-secondary">用户</th>
              <th className="py-2 text-2xs text-ink-secondary">金额</th>
              <th className="py-2 text-2xs text-ink-secondary">套餐</th>
              <th className="py-2 text-2xs text-ink-secondary">状态</th>
              <th className="py-2 text-2xs text-ink-secondary">创建时间</th>
              <th className="py-2 text-2xs text-ink-secondary">退款时间</th>
              <th className="py-2 text-2xs text-ink-secondary">操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((o) => (
              <tr key={o.id} className="border-b border-line-soft last:border-0">
                <td className="py-2 text-ink font-mono text-2xs">{o.id}</td>
                <td className="py-2 text-ink-secondary">{o.ownerEmail}</td>
                <td className="py-2 text-ink-secondary">{(o.amountCents / 100).toFixed(2)} {o.currency}</td>
                <td className="py-2 text-ink-secondary">{planLabel[o.plan]}</td>
                <td className="py-2"><Badge tone={statusTone[o.status]}>{statusLabel[o.status]}</Badge></td>
                <td className="py-2 text-ink-secondary">{o.createdAt}</td>
                <td className="py-2 text-ink-secondary">{o.refundedAt ?? '—'}</td>
                <td className="py-2 text-2xs">
                  {/* 仅已支付单可操作；其余状态一律不可操作 */}
                  {o.status === 'paid' ? (
                    <>
                      <button className="text-green hover:underline" onClick={() => setAction({ type: 'adjust', orderId: o.id })}>权益修正</button>
                      <button className="ml-3 text-red hover:underline" onClick={() => setAction({ type: 'refund', orderId: o.id })}>退款</button>
                    </>
                  ) : (
                    <span className="text-ink-muted">—</span>
                  )}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={8} className="py-6 text-center text-2xs text-ink-muted">没有符合条件的订单，请调整搜索或筛选条件</td></tr>
            )}
          </tbody>
        </table>
      </Card>

      {/* 退款 / 权益修正 二次确认弹窗（必填原因写入审计） */}
      <ConfirmModal
        open={action !== null}
        title={action?.type === 'refund' ? '订单退款' : '权益修正'}
        description={
          action?.type === 'refund'
            ? target
              ? `确认对订单「${target.id}」执行退款？金额 ${(target.amountCents / 100).toFixed(2)} ${target.currency}；用户权益将被撤销。`
              : ''
            : target
              ? `确认对订单「${target.id}」（${target.ownerEmail}）执行权益修正？请在原因中写明修正内容（如延长有效期 / 补偿额度）；操作记入审计日志。`
              : ''
        }
        confirmText={action?.type === 'refund' ? '确认退款' : '确认修正'}
        requireReason
        danger={action?.type === 'refund'}
        onConfirm={(reason) => {
          toast.success(`${action?.type === 'refund' ? '退款已执行' : '权益修正已执行'}，审计已记：${reason}`)
          setAction(null)
        }}
        onCancel={() => setAction(null)}
      />
    </div>
  )
}
