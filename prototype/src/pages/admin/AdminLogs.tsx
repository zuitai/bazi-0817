// ============================================================
// 文件作用：管理端日志查看（审计/操作/系统错误 三 Tab + 中文筛选 + 中文导出）
// 使用方：  路由 /admin/logs
// 对外暴露：<AdminLogs>
// 注：UI 规范 §7 铁律——所有标签/动作/对象/状态/筛选/导出表头一律中文，不出现英文标签；
//     筛选受控接活（前端过滤）；时间默认"全部"；操作人 system 一律显示"系统"
// ============================================================

import { useMemo, useState } from 'react'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Select } from '../../components/ui/Input'
import { toast } from '../../components/ui/Toast'
import { adminLogs } from '../../mocks/adminLogs'

const TABS = [
  { key: 'all', label: '全部' },
  { key: '审计', label: '审计' },
  { key: '操作', label: '操作' },
  { key: '系统错误', label: '系统错误' },
] as const

const resultTone = { 成功: 'good-soft', 失败: 'bad-soft', 告警: 'warn' } as const

// 动作类型选项 → 数据中动作名的匹配词（value 为内部枚举，label 全中文）
const ACTION_FILTERS = [
  { value: 'all', label: '全部', words: [] as string[] },
  { value: 'ban', label: '封禁', words: ['封禁'] },
  { value: 'view', label: '查看敏感数据', words: ['查看排盘', '查看 AI 对话'] },
  { value: 'refund', label: '退款', words: ['退款'] },
  { value: 'config', label: '改配置', words: ['调整订阅定价'] },
]

// 对象类型选项 → target 字段的匹配词
const TARGET_FILTERS = [
  { value: 'all', label: '全部', words: [] as string[] },
  { value: 'user', label: '用户', words: ['用户'] },
  { value: 'chart', label: '盘面', words: ['盘面'] },
  { value: 'conversation', label: '对话', words: ['会话'] },
  { value: 'order', label: '订单', words: ['订单'] },
]

/** 从日志数据派生时间基准日（取最新一条的日期），用于相对天数过滤 */
function latestLogDate(): string {
  const dates = adminLogs.map((l) => l.timestamp.slice(0, 10)).sort()
  return dates[dates.length - 1] ?? ''
}

/** 计算某条日志距基准日的天数（同一天为 0） */
function daysFromBase(timestamp: string, base: string): number {
  const t = new Date(timestamp.slice(0, 10)).getTime()
  const b = new Date(base).getTime()
  if (Number.isNaN(t) || Number.isNaN(b)) return Number.POSITIVE_INFINITY
  return Math.round((b - t) / 86400000)
}

export function AdminLogs() {
  const [tab, setTab] = useState<typeof TABS[number]['key']>('all')
  // 四个筛选（草稿态 + 查询应用态）
  const [draft, setDraft] = useState({ operator: 'all', time: 'all', action: 'all', target: 'all' })
  const [applied, setApplied] = useState(draft)

  /** 按分类 + 应用态筛选条件过滤日志 */
  const filtered = useMemo(() => {
    const base = latestLogDate()
    const actionDef = ACTION_FILTERS.find((a) => a.value === applied.action)!
    const targetDef = TARGET_FILTERS.find((t) => t.value === applied.target)!
    return adminLogs.filter((l) => {
      if (tab !== 'all' && l.category !== tab) return false
      if (applied.operator !== 'all' && l.operator !== applied.operator) return false
      // 时间档：今日=0 天内、周=7 天内、月=30 天内（以数据基准日计）
      if (applied.time !== 'all') {
        const limit = applied.time === 'today' ? 0 : applied.time === 'week' ? 7 : 30
        if (daysFromBase(l.timestamp, base) > limit) return false
      }
      if (actionDef.words.length > 0 && !actionDef.words.some((w) => l.action.includes(w))) return false
      if (targetDef.words.length > 0 && !targetDef.words.some((w) => l.target.includes(w))) return false
      return true
    })
  }, [tab, applied])

  /** 操作人统一中文展示（system → 系统） */
  function operatorLabel(operator: string): string {
    return operator === 'system' ? '系统' : operator
  }

  return (
    <div>
      <h1 className="page-title text-ink mb-1">日志查看</h1>
      <p className="text-base text-ink-secondary mb-5">审计 / 操作 / 系统错误日志统一只读查看；全中文筛选与导出</p>

      {/* Tab */}
      <div className="flex gap-2 mb-4 border-b border-line-soft">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`relative px-4 py-2 text-base transition-colors ${tab === t.key ? 'text-green font-bold' : 'text-ink-secondary hover:text-ink'}`}
          >
            {t.label}
            {tab === t.key && <span className="absolute left-0 right-0 bottom-[-1px] h-[3px] bg-green rounded-t-full" />}
          </button>
        ))}
      </div>

      {/* 筛选条（中文、受控；查询生效） */}
      <Card className="mb-4">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <Select label="操作人" options={[{ value: 'all', label: '全部' }, { value: 'owner@bazi.local', label: 'owner@bazi.local' }, { value: 'system', label: '系统' }]} value={draft.operator} onChange={(e) => setDraft({ ...draft, operator: e.target.value })} />
          <Select label="时间范围" options={[{ value: 'all', label: '全部' }, { value: 'today', label: '今日' }, { value: 'week', label: '近 7 天' }, { value: 'month', label: '近 30 天' }]} value={draft.time} onChange={(e) => setDraft({ ...draft, time: e.target.value })} />
          <Select label="动作类型" options={ACTION_FILTERS.map(({ value, label }) => ({ value, label }))} value={draft.action} onChange={(e) => setDraft({ ...draft, action: e.target.value })} />
          <Select label="对象" options={TARGET_FILTERS.map(({ value, label }) => ({ value, label }))} value={draft.target} onChange={(e) => setDraft({ ...draft, target: e.target.value })} />
          <div className="flex items-end gap-2">
            <Button variant="primary" onClick={() => setApplied({ ...draft })}>查询</Button>
            <Button variant="ghost" onClick={() => { const empty = { operator: 'all', time: 'all', action: 'all', target: 'all' }; setDraft(empty); setApplied(empty) }}>重置</Button>
          </div>
        </div>
      </Card>

      {/* 表格 */}
      <Card bordered padding="md">
        <div className="section-heading">
          <h2 className="section-title">日志列表（{filtered.length} 条）</h2>
          <Button variant="secondary" size="sm" onClick={() => toast.info('导出功能接入后端后可用（原型占位，中文表头）')}>导出</Button>
        </div>
        <table className="w-full text-base">
          <thead>
            <tr className="text-left border-b border-line-soft">
              <th className="py-2 text-2xs text-ink-secondary">时间</th>
              <th className="py-2 text-2xs text-ink-secondary">操作人</th>
              <th className="py-2 text-2xs text-ink-secondary">动作</th>
              <th className="py-2 text-2xs text-ink-secondary">对象</th>
              <th className="py-2 text-2xs text-ink-secondary">结果</th>
              <th className="py-2 text-2xs text-ink-secondary">分类</th>
              <th className="py-2 text-2xs text-ink-secondary">详情</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((l) => (
              <tr key={l.id} className="border-b border-line-soft last:border-0">
                <td className="py-2 text-ink-secondary font-mono text-2xs">{l.timestamp}</td>
                <td className="py-2 text-ink-secondary">{operatorLabel(l.operator)}</td>
                <td className="py-2 text-ink">{l.action}</td>
                <td className="py-2 text-ink-secondary">{l.target}</td>
                <td className="py-2"><Badge tone={resultTone[l.result]}>{l.result}</Badge></td>
                <td className="py-2"><Badge tone={l.category === '系统错误' ? 'danger' : l.category === '审计' ? 'gold' : 'neutral'}>{l.category}</Badge></td>
                <td className="py-2 text-2xs text-ink-secondary max-w-md">{l.detail}</td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="py-6 text-center text-2xs text-ink-muted">没有符合条件的日志，请调整筛选条件</td></tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  )
}
