// ============================================================
// 文件作用：管理端 AI 用量与费用监控（按天/模型/用户 + 阈值线 + 告警状态）
// 使用方：  路由 /admin/ai-cost
// 对外暴露：<AdminAiCost>
// 纪律：    全中文；告警条浅红底 + 红色徽标；阈值线红色虚线
// ============================================================

import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { toast } from '../../components/ui/Toast'
import { AlertTriangleIcon } from '../../components/ui/AdminIcons'
import { aiCostByDay, aiCostByModel, aiCostByUser, aiCostThreshold } from '../../mocks/adminAiCost'

export function AdminAiCost() {
  const maxDayCost = Math.max(...aiCostByDay.map((d) => d.costCents))
  return (
    <div>
      <h1 className="page-title text-ink mb-1">AI 用量与费用监控</h1>
      <p className="text-base text-ink-secondary mb-5">按天 / 模型 / 用户维度统计；费用超阈值告警（邮件通知）</p>

      {/* 告警条 */}
      <div className="bg-red-soft border border-red-line rounded-md p-3 flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          {/* 告警图标：三角形叹号线性 SVG，红色令牌仅用于告警语境 */}
          <AlertTriangleIcon className="w-5 h-5 shrink-0 text-red" />
          <div>
            <div className="text-base text-ink font-medium">告警：今日 AI 费用超阈值</div>
            <div className="text-2xs text-ink-secondary">阈值 {(aiCostThreshold.dailyCents / 100).toFixed(0)} 元 · 当前 {(aiCostByDay[aiCostByDay.length - 1].costCents / 100).toFixed(0)} 元 · 通知 {aiCostThreshold.alertEmail}</div>
          </div>
        </div>
        {/* 告警入口：统一描边按钮（原 meta-badge-danger 类在 legacy 中不存在，渲染成裸文字） */}
        <Button variant="secondary" size="sm" onClick={() => toast.info('告警详情接入后端后可用（原型占位）')}>{aiCostThreshold.status}</Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <Card bordered padding="lg">
          <h2 className="section-title mb-3">按天费用（近 7 天）</h2>
          <div className="space-y-2">
            {aiCostByDay.map((d) => {
              const isOver = d.costCents > aiCostThreshold.dailyCents
              return (
                <div key={d.day} className="flex items-center gap-3">
                  <span className="w-12 text-2xs text-ink-secondary">{d.day}</span>
                  <div className="flex-1 h-4 bg-paper-sunk rounded-full relative overflow-hidden">
                    <div className={`absolute inset-y-0 left-0 rounded-full ${isOver ? 'bg-red' : 'bg-green'}`} style={{ width: `${(d.costCents / maxDayCost) * 100}%` }} />
                    {/* 阈值线（红色虚线） */}
                    <div className="absolute inset-y-0 border-l-2 border-red border-dashed" style={{ left: `${(aiCostThreshold.dailyCents / maxDayCost) * 100}%` }} />
                  </div>
                  <span className={`w-20 text-right text-2xs ${isOver ? 'text-red font-bold' : 'text-ink-secondary'}`}>
                    {(d.costCents / 100).toFixed(0)} 元
                  </span>
                </div>
              )
            })}
          </div>
        </Card>

        <Card bordered padding="lg">
          <h2 className="section-title mb-3">按模型</h2>
          <table className="w-full text-base">
            <thead>
              <tr className="text-left border-b border-line-soft">
                <th className="py-2 text-2xs text-ink-secondary">模型</th>
                <th className="py-2 text-2xs text-ink-secondary">调用次数</th>
                <th className="py-2 text-2xs text-ink-secondary">费用</th>
                <th className="py-2 text-2xs text-ink-secondary">平均</th>
              </tr>
            </thead>
            <tbody>
              {aiCostByModel.map((m) => (
                <tr key={m.model} className="border-b border-line-soft last:border-0">
                  <td className="py-2 text-ink">{m.model}</td>
                  <td className="py-2 text-ink-secondary">{m.calls}</td>
                  <td className="py-2 text-ink">{(m.costCents / 100).toFixed(2)} 元</td>
                  <td className="py-2 text-ink-secondary">{(m.avgCostCents / 100).toFixed(2)} 元</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>

      <Card bordered padding="lg">
        <h2 className="section-title mb-3">按用户（费用 Top 5）</h2>
        <table className="w-full text-base">
          <thead>
            <tr className="text-left border-b border-line-soft">
              <th className="py-2 text-2xs text-ink-secondary">用户</th>
              <th className="py-2 text-2xs text-ink-secondary">调用次数</th>
              <th className="py-2 text-2xs text-ink-secondary">费用</th>
            </tr>
          </thead>
          <tbody>
            {aiCostByUser.map((u) => (
              <tr key={u.userEmail} className="border-b border-line-soft last:border-0">
                <td className="py-2 text-ink">{u.userEmail}</td>
                <td className="py-2 text-ink-secondary">{u.calls}</td>
                <td className="py-2 text-ink">{(u.costCents / 100).toFixed(2)} 元</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  )
}
