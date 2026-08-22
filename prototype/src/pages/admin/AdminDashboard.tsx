// ============================================================
// 文件作用：数据看板（指标卡 + 趋势图占位）
// 使用方：  路由 /admin
// 对外暴露：<AdminDashboard>
// 纪律：    全中文；指标卡 paper-card；趋势三色一律走 token（注册=金、排盘=绿、AI 调用=墨灰，
//           用 Tailwind fill-* 类，禁止裸 hex）；日/周/月切换为原型占位控件
// ============================================================

import { useState } from 'react'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { toast } from '../../components/ui/Toast'
import { dashboardMetrics, dashboardTrend } from '../../mocks/adminDashboard'

/** 趋势周期档位（月=当前真实数据，日/周为原型占位） */
const RANGE_TABS = [
  { key: 'day', label: '日', rangeLabel: '近 24 小时' },
  { key: 'week', label: '周', rangeLabel: '近 7 天' },
  { key: 'month', label: '月', rangeLabel: '近 30 天' },
] as const
type RangeKey = typeof RANGE_TABS[number]['key']

/** 迷你柱状图：颜色一律传 Tailwind fill token 类（fill-gold / fill-green / fill-ink-muted） */
function MiniBar({ values, fillClass, label }: { values: number[]; fillClass: string; label: string }) {
  const max = Math.max(...values)
  return (
    <svg viewBox={`0 0 ${values.length * 10} 40`} className="w-full h-10" preserveAspectRatio="none" aria-hidden="true">
      {values.map((v, i) => {
        const h = (v / max) * 36
        return <rect key={i} x={i * 10 + 1} y={40 - h} width="8" height={h} className={fillClass} rx="1" />
      })}
      {/* 图表文本等价物由外层 role=img 的 aria-label 提供 */}
      <title>{label}</title>
    </svg>
  )
}

export function AdminDashboard() {
  // 趋势周期切换（原型占位：仅月档有完整数据，日/周档如实标注）
  const [range, setRange] = useState<RangeKey>('month')
  const currentRange = RANGE_TABS.find((r) => r.key === range)!

  /** 切换趋势档位；非月档提示为占位示意 */
  function switchRange(key: RangeKey) {
    setRange(key)
    if (key !== 'month') toast.info('日/周视图接入后端后可用，当前以近 30 天数据示意')
  }

  return (
    <div>
      <h1 className="page-title text-ink mb-1">数据看板</h1>
      <p className="text-base text-ink-secondary mb-5">{currentRange.rangeLabel} · 关键指标</p>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-5">
        {dashboardMetrics.map((m) => (
          <Card key={m.label}>
            <div className="text-2xs text-ink-secondary">{m.label}</div>
            <div className="serif-title text-2xl text-ink mt-1">{m.value}<span className="text-2xs text-ink-muted ml-1">{m.unit}</span></div>
            <Badge tone={m.tone === 'success' ? 'good-soft' : m.tone === 'warn' ? 'bad-soft' : 'neutral'} className="mt-2">
              {m.delta}
            </Badge>
          </Card>
        ))}
      </div>

      <Card bordered padding="lg">
        <div className="flex items-center justify-between mb-3">
          <h2 className="section-title">趋势（{currentRange.rangeLabel}）</h2>
          {/* 日/周/月切换控件（占位）：当前项绿色横条 + 字色变绿 + 字重 700 */}
          <div className="flex gap-1 border-b border-line-soft" role="tablist" aria-label="趋势周期切换">
            {RANGE_TABS.map((r) => (
              <button
                key={r.key}
                role="tab"
                aria-selected={range === r.key}
                onClick={() => switchRange(r.key)}
                className={`relative px-3 py-1 text-2xs transition-colors ${range === r.key ? 'text-green font-bold' : 'text-ink-secondary hover:text-ink'}`}
              >
                {r.label}
                {range === r.key && <span className="absolute left-0 right-0 bottom-[-1px] h-[3px] bg-green rounded-t-full" />}
              </button>
            ))}
          </div>
        </div>
        {range !== 'month' && (
          <p className="mb-3 text-2xs text-ink-muted">（原型占位：日/周聚合数据接入后端后展示，此处以近 30 天数据示意）</p>
        )}
        <div className="space-y-3">
          {dashboardTrend.series.map((s) => (
            <div key={s.label}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-base text-ink">{s.label}</span>
                <span className="text-2xs text-ink-secondary">峰值 {Math.max(...s.values)}</span>
              </div>
              {/* 序列文本等价物：屏幕阅读器可读出该序列的含义与峰值 */}
              <div
                role="img"
                aria-label={`${currentRange.rangeLabel}${s.label}每日趋势柱状图，共 ${s.values.length} 个数据点，峰值 ${Math.max(...s.values)}`}
              >
                <MiniBar
                  values={s.values}
                  label={`${currentRange.rangeLabel}${s.label}趋势`}
                  fillClass={s.label === '注册' ? 'fill-gold' : s.label === '排盘' ? 'fill-green' : 'fill-ink-muted'}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
