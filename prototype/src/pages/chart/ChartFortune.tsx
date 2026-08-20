// ============================================================
// 文件作用：大运流年（时间轴 + 8 步大运 + 逐年卡片）
// 使用方：  路由 /chart/:id/fortune
// 对外暴露：<ChartFortune>
// 纪律：    时间轴绿圆点（与旧项目一致）；趋势色点 + 文字标签
// ============================================================

import { useParams } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { fortuneSteps, liunianList } from '../../mocks/fortune'

const trendTone = { 吉: 'good-soft', 平: 'neutral-soft', 忌: 'bad-soft' } as const

export function ChartFortune() {
  const { id } = useParams()
  return (
    <div className="container-page py-5">
      <span className="eyebrow">大运流年</span>
      <h1 className="page-title text-ink mt-2 mb-1">大运流年</h1>
      <p className="text-base text-ink-secondary mb-5">盘面 ID：{id} · 基于扶抑法喜忌评估</p>

      <Card bordered padding="lg">
        <div className="section-heading">
          <h2 className="section-title">大运 8 步时间轴</h2>
          <span className="text-2xs text-ink-muted">每步 10 年</span>
        </div>
        <div className="relative">
          {/* 时间轴线（绿色） */}
          <div className="absolute left-4 top-0 bottom-0 w-px bg-green-line hidden md:block" />
          <div className="space-y-3">
            {fortuneSteps.map((s) => (
              <div key={s.decade} className="md:pl-10 relative">
                {/* 时间轴圆点（绿色） */}
                <span className="hidden md:block absolute left-2.5 top-3 w-3 h-3 rounded-full bg-green border-2 border-paper-soft" />
                <div className="paper-card p-3">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div>
                      <div className="text-2xs text-ink-muted">第 {s.decade} 步 · {s.startAge}-{s.endAge} 岁</div>
                      <div className="serif-title text-xl text-ink mt-1">{s.label}</div>
                    </div>
                    <Badge tone={trendTone[s.trend as '吉' | '平' | '忌']}>{s.trend}</Badge>
                  </div>
                  <p className="text-2xs text-ink-secondary mt-2 leading-relaxed">{s.summary}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <Card padding="lg" className="mt-4">
        <div className="section-heading">
          <h2 className="section-title">流年（近 12 年）</h2>
          <Button variant="locked" size="sm">AI 深度解读（会员）</Button>
        </div>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
          {liunianList.map((ln) => (
            <div key={ln.year} className="paper-card p-2 text-center">
              <div className="text-2xs text-ink-secondary">{ln.year}</div>
              <div className="serif-title text-base text-ink">{ln.stem}{ln.branch}</div>
              <Badge tone={trendTone[ln.trend as '吉' | '平' | '忌']} className="mt-1">{ln.trend}</Badge>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
