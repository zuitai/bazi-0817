// ============================================================
// 文件作用：运势日历（月视图 + 每日趋势色点 + 周/月/年切换 Tab）
// 使用方：  路由 /calendar
// 对外暴露：<Calendar>
// 纪律：    趋势色点 + 中文标签（吉/平/忌）；月格 + 干支提示；周/月/年切换用底部绿色横条当前项
// ============================================================

import { useState } from 'react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { calendarMonth, calendarMeta } from '../mocks/calendar'

type ViewMode = 'week' | 'month' | 'year'

// 趋势点配色（与旧项目一致）
const dotColor = {
  吉: '#1f654b',   // 绿
  平: '#5f6560',   // 灰
  忌: '#98423a',   // 红
} as const

const trendTone = { 吉: 'good-soft', 平: 'neutral-soft', 忌: 'bad-soft' } as const

export function Calendar() {
  const [view, setView] = useState<ViewMode>('month')

  return (
    <div className="container-page py-5">
      <div className="section-heading">
        <div>
          <span className="eyebrow">运势日历</span>
          <h1 className="page-title text-ink mt-2 mb-1">运势日历</h1>
          <p className="text-base text-ink-secondary">{calendarMeta.month} · 基于{calendarMeta.school}喜忌评估</p>
        </div>
        <div className="flex gap-1 border border-line-soft rounded-md overflow-hidden bg-paper-soft">
          {(['week', 'month', 'year'] as ViewMode[]).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`px-3 py-1.5 text-2xs transition-colors ${view === v ? 'bg-green-deep text-paper-on-dark' : 'bg-paper-soft text-ink hover:bg-paper-sunk'}`}
            >
              {v === 'week' ? calendarMeta.weekView : v === 'month' ? calendarMeta.monthView : calendarMeta.yearView}
            </button>
          ))}
        </div>
      </div>

      <Card bordered padding="lg">
        {view === 'month' && (
          <>
            <div className="flex items-center gap-4 mb-4 text-2xs">
              <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full" style={{ background: dotColor.吉 }} /><span className="text-ink">吉</span></div>
              <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full" style={{ background: dotColor.平 }} /><span className="text-ink-secondary">平</span></div>
              <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full" style={{ background: dotColor.忌 }} /><span className="text-ink">忌</span></div>
            </div>
            <div className="grid grid-cols-7 gap-2">
              {['一', '二', '三', '四', '五', '六', '日'].map((w) => (
                <div key={w} className="text-2xs text-ink-secondary text-center py-1 serif-title" style={{ fontSize: '14px' }}>{w}</div>
              ))}
              {calendarMonth.map((d) => (
                <div key={d.day} className="paper-card p-2 min-h-[68px] hover:paper-card-hover transition-shadow">
                  <div className="flex items-center justify-between">
                    <span className="text-2xs text-ink-secondary">{d.day}</span>
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: dotColor[d.trend] }} title={d.trend} />
                  </div>
                  <div className="serif-title text-sm text-ink mt-1">{d.stem}{d.branch}</div>
                  <div className="text-3xs text-ink-muted mt-1 truncate">{d.hint}</div>
                </div>
              ))}
            </div>
          </>
        )}
        {view === 'week' && (
          <div className="space-y-2">
            <p className="text-base text-ink-secondary mb-2">本周（示意 7 天）</p>
            {calendarMonth.slice(0, 7).map((d) => (
              <div key={d.day} className="flex items-center justify-between paper-card p-3">
                <div className="flex items-center gap-3">
                  <span className="serif-title text-xl text-ink w-8 text-center">{d.day}</span>
                  <span className="text-base text-ink serif-title">{d.stem}{d.branch}</span>
                </div>
                <Badge tone={trendTone[d.trend]}>{d.trend} · {d.hint}</Badge>
              </div>
            ))}
          </div>
        )}
        {view === 'year' && (
          <div className="text-center text-base text-ink-secondary py-8">
            年视图（原型示意：切换月历缩略）
            <div className="mt-4 grid grid-cols-4 md:grid-cols-6 gap-2">
              {Array.from({ length: 12 }, (_, i) => (
                <div key={i} className="paper-card p-2 text-center">
                  <div className="text-2xs text-ink-secondary">{i + 1} 月</div>
                  <div className="mt-1 flex justify-center gap-0.5">
                    {Array.from({ length: 5 }, (_, j) => (
                      <span key={j} className="w-1.5 h-1.5 rounded-full" style={{ background: dotColor[['吉', '平', '忌'][(i + j) % 3] as '吉' | '平' | '忌'] }} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>

      <div className="text-center mt-5">
        <Button variant="locked">{calendarMeta.aiUnlock}</Button>
      </div>

      <p className="text-center mt-3 text-3xs text-ink-muted">所有内容仅供娱乐参考 · 不构成决策建议</p>
    </div>
  )
}
