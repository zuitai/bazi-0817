// ============================================================
// 文件作用：数据看板（指标卡 + 趋势图占位）
// 使用方：  路由 /admin
// 对外暴露：<AdminDashboard>
// 纪律：    全中文；指标卡 paper-card；趋势用绿色 / 金色 / 灰色 三色（注册=金、排盘=绿、其他=灰）；与用户端共享视觉但表格更简洁
// ============================================================

import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { dashboardMetrics, dashboardTrend } from '../../mocks/adminDashboard'

function MiniBar({ values, color }: { values: number[]; color: string }) {
  const max = Math.max(...values)
  return (
    <svg viewBox={`0 0 ${values.length * 10} 40`} className="w-full h-10" preserveAspectRatio="none">
      {values.map((v, i) => {
        const h = (v / max) * 36
        return <rect key={i} x={i * 10 + 1} y={40 - h} width="8" height={h} fill={color} rx="1" />
      })}
    </svg>
  )
}

export function AdminDashboard() {
  return (
    <div>
      <h1 className="page-title text-ink mb-1">数据看板</h1>
      <p className="text-base text-ink-secondary mb-5">{dashboardTrend.range} · 关键指标</p>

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
        <h2 className="section-title mb-3">趋势（{dashboardTrend.range}）</h2>
        <div className="space-y-3">
          {dashboardTrend.series.map((s) => (
            <div key={s.label}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-base text-ink">{s.label}</span>
                <span className="text-2xs text-ink-secondary">峰值 {Math.max(...s.values)}</span>
              </div>
              <MiniBar
                values={s.values}
                color={s.label === '注册' ? '#b38a43' : s.label === '排盘' ? '#1f654b' : '#5f6560'}
              />
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
