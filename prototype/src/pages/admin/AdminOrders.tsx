// ============================================================
// 文件作用：管理端订单与退款（订单查询 + 退款二次确认 + 权益修正）
// 使用方：  路由 /admin/orders
// 对外暴露：<AdminOrders>
// 纪律：    全中文；列表 paper-card；退款按钮红色（与状态色一致）
// ============================================================

import { useState } from 'react'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { ConfirmModal } from '../../components/ui/ConfirmModal'
import { toast } from '../../components/ui/Toast'
import { adminOrders } from '../../mocks/adminOrders'

const statusLabel = { paid: '已支付', pending: '待支付', refunded: '已退款', failed: '支付失败' } as const
const statusTone = { paid: 'good-soft', pending: 'warn', refunded: 'neutral', failed: 'bad-soft' } as const
const planLabel = { monthly: '月订阅', yearly: '年订阅' } as const

export function AdminOrders() {
  const [refundId, setRefundId] = useState<string | null>(null)
  const target = adminOrders.find((o) => o.id === refundId)

  return (
    <div>
      <h1 className="page-title text-ink mb-1">订单与退款</h1>
      <p className="text-base text-ink-secondary mb-5">订单查询、退款（人工确认后操作）、权益修正</p>

      <Card bordered padding="md">
        <div className="section-heading">
          <h2 className="section-title">订单列表</h2>
          <Button variant="ghost" size="sm" onClick={() => toast.success('已导出（原型占位）')}>导出 CSV</Button>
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
            {adminOrders.map((o) => (
              <tr key={o.id} className="border-b border-line-soft last:border-0">
                <td className="py-2 text-ink font-mono text-2xs">{o.id}</td>
                <td className="py-2 text-ink-secondary">{o.ownerEmail}</td>
                <td className="py-2 text-ink-secondary">{(o.amountCents / 100).toFixed(2)} {o.currency}</td>
                <td className="py-2 text-ink-secondary">{planLabel[o.plan]}</td>
                <td className="py-2"><Badge tone={statusTone[o.status]}>{statusLabel[o.status]}</Badge></td>
                <td className="py-2 text-ink-secondary">{o.createdAt}</td>
                <td className="py-2 text-ink-secondary">{o.refundedAt ?? '—'}</td>
                <td className="py-2 text-2xs">
                  {o.status === 'paid' ? (
                    <button className="text-red hover:underline" onClick={() => setRefundId(o.id)}>退款</button>
                  ) : (
                    <button className="text-green hover:underline">权益修正</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <ConfirmModal
        open={refundId !== null}
        title="订单退款"
        description={target ? `确认对订单「${target.id}」执行退款？金额 ${(target.amountCents / 100).toFixed(2)} ${target.currency}；用户权益将被撤销。` : ''}
        confirmText="确认退款"
        requireReason
        danger
        onConfirm={(reason) => {
          toast.success(`退款已执行，审计已记：${reason}`)
          setRefundId(null)
        }}
        onCancel={() => setRefundId(null)}
      />
    </div>
  )
}
