// ============================================================
// 文件作用：管理端风控（异常调用列表 + 手动限流调整）
// 使用方：  路由 /admin/risk
// 对外暴露：<AdminRisk>
// 纪律：    全中文；等级徽标（高=红、中=金、低=灰）；paper-card 列表 + 手动调整卡；
//           封禁 / 加重限流属危险操作——一律走 ConfirmModal 二次确认 + 必填原因（写入审计）
// ============================================================

import { useState } from 'react'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { ConfirmModal } from '../../components/ui/ConfirmModal'
import { toast } from '../../components/ui/Toast'
import { adminRisks } from '../../mocks/adminRisk'

const levelTone = { 高: 'danger', 中: 'gold', 低: 'neutral' } as const

/** 风控行内动作弹窗的状态：对哪个用户、执行哪种动作 */
interface RiskAction {
  type: 'ban' | 'throttle'
  riskId: string
  userEmail: string
}

export function AdminRisk() {
  // 行内危险动作弹窗状态
  const [action, setAction] = useState<RiskAction | null>(null)
  // 手动限流卡输入（受控）：邮箱为空时禁用「应用」
  const [manualEmail, setManualEmail] = useState('')
  const [manualLimit, setManualLimit] = useState(30)

  return (
    <div>
      <h1 className="page-title text-ink mb-1">风控</h1>
      <p className="text-base text-ink-secondary mb-5">异常调用识别 / 手动限流调整</p>

      <Card bordered padding="md">
        <table className="w-full text-base">
          <thead>
            <tr className="text-left border-b border-line-soft">
              <th className="py-2 text-2xs text-ink-secondary">风险 ID</th>
              <th className="py-2 text-2xs text-ink-secondary">用户</th>
              <th className="py-2 text-2xs text-ink-secondary">类型</th>
              <th className="py-2 text-2xs text-ink-secondary">详情</th>
              <th className="py-2 text-2xs text-ink-secondary">等级</th>
              <th className="py-2 text-2xs text-ink-secondary">检出时间</th>
              <th className="py-2 text-2xs text-ink-secondary">已采取措施</th>
              <th className="py-2 text-2xs text-ink-secondary">操作</th>
            </tr>
          </thead>
          <tbody>
            {adminRisks.map((r) => (
              <tr key={r.id} className="border-b border-line-soft last:border-0">
                <td className="py-2 text-ink font-mono text-2xs">{r.id}</td>
                <td className="py-2 text-ink-secondary">{r.userEmail}</td>
                <td className="py-2 text-ink">{r.type}</td>
                <td className="py-2 text-ink-secondary max-w-xs">{r.detail}</td>
                <td className="py-2"><Badge tone={levelTone[r.level as '高' | '中' | '低']}>{r.level}</Badge></td>
                <td className="py-2 text-ink-secondary">{r.detectedAt}</td>
                <td className="py-2 text-ink-secondary">{r.action}</td>
                <td className="py-2 text-2xs">
                  {/* 危险操作：只负责打开二次确认弹窗，确认后才生效并记审计 */}
                  <button className="text-green hover:underline" onClick={() => setAction({ type: 'throttle', riskId: r.id, userEmail: r.userEmail })}>加重限流</button>
                  <button className="ml-3 text-red hover:underline" onClick={() => setAction({ type: 'ban', riskId: r.id, userEmail: r.userEmail })}>封禁账号</button>
                  <button className="ml-3 text-ink-secondary hover:underline" onClick={() => toast.info('已忽略该风险记录（原型占位）')}>忽略</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Card className="mt-4">
        <h2 className="section-title mb-2">手动限流调整</h2>
        <p className="text-2xs text-ink-secondary leading-relaxed">对单个账号临时调整每日 AI 调用上限与排盘上限；操作记审计。</p>
        <div className="flex flex-wrap items-end gap-3 mt-3">
          <input
            type="text"
            placeholder="用户邮箱"
            aria-label="用户邮箱"
            value={manualEmail}
            onChange={(e) => setManualEmail(e.target.value)}
            className="bg-paper-soft border border-line-soft rounded-md px-3 py-2 text-base text-ink focus:border-green focus:outline-none transition-colors"
          />
          <input
            type="number"
            value={manualLimit}
            onChange={(e) => setManualLimit(Number(e.target.value))}
            aria-label="AI 调用上限（次/日）"
            className="w-24 bg-paper-soft border border-line-soft rounded-md px-3 py-2 text-base text-ink focus:border-green focus:outline-none transition-colors"
          />
          <span className="text-2xs text-ink-secondary">次/日（AI 调用上限）</span>
          {/* 邮箱为空时不允许提交，避免误把限流应用到空目标 */}
          <Button variant="primary" size="sm" disabled={!manualEmail.trim()} onClick={() => toast.success(`已将 ${manualEmail} 的 AI 调用上限调整为 ${manualLimit} 次/日，审计已记录`)}>应用</Button>
        </div>
      </Card>

      {/* 封禁 / 加重限流 二次确认弹窗（必填原因写入审计） */}
      <ConfirmModal
        open={action !== null}
        title={action?.type === 'ban' ? '封禁账号' : '加重限流'}
        description={
          action?.type === 'ban'
            ? `确认封禁「${action?.userEmail}」？封禁期间该账号无法登录；风险记录 ${action?.riskId} 将关联归档；操作记入审计日志。`
            : `确认对「${action?.userEmail}」加重限流？该账号每日调用上限将被下调；风险记录 ${action?.riskId} 将关联归档；操作记入审计日志。`
        }
        confirmText={action?.type === 'ban' ? '确认封禁' : '确认加重限流'}
        requireReason
        danger={action?.type === 'ban'}
        onConfirm={(reason) => {
          toast.success(`${action?.type === 'ban' ? '封禁' : '加重限流'}已生效，审计已记：${reason}`)
          setAction(null)
        }}
        onCancel={() => setAction(null)}
      />
    </div>
  )
}
