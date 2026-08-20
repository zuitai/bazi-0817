// ============================================================
// 文件作用：管理端风控（异常调用列表 + 手动限流调整）
// 使用方：  路由 /admin/risk
// 对外暴露：<AdminRisk>
// 纪律：    全中文；等级徽标（高=红、中=金、低=灰）；paper-card 列表 + 手动调整卡
// ============================================================

import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { toast } from '../../components/ui/Toast'
import { adminRisks } from '../../mocks/adminRisk'

const levelTone = { 高: 'danger', 中: 'gold', 低: 'neutral' } as const

export function AdminRisk() {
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
                  <button className="text-green hover:underline" onClick={() => toast.info('已加重限流（原型占位）')}>加重限流</button>
                  <button className="ml-3 text-red hover:underline" onClick={() => toast.info('已封禁（原型占位）')}>封禁账号</button>
                  <button className="ml-3 text-ink-secondary hover:underline" onClick={() => toast.info('已忽略（原型占位）')}>忽略</button>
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
          <input type="text" placeholder="用户邮箱" className="bg-paper-soft border border-line-soft rounded-md px-3 py-2 text-base text-ink focus:border-green focus:outline-none transition-colors" />
          <input type="number" defaultValue={30} className="w-24 bg-paper-soft border border-line-soft rounded-md px-3 py-2 text-base text-ink focus:border-green focus:outline-none transition-colors" />
          <span className="text-2xs text-ink-secondary">次/日（AI 调用上限）</span>
          <Button variant="primary" size="sm" onClick={() => toast.success('已保存（原型占位）')}>应用</Button>
        </div>
      </Card>
    </div>
  )
}
