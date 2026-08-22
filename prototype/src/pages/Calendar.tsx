// ============================================================
// 文件作用：运势日历（月视图 + 每日趋势色点 + 周/月/年切换 Tab）
// 使用方：  路由 /calendar
// 对外暴露：<Calendar>
// 纪律：    趋势色点用设计令牌（bg-green/bg-ink-muted/bg-red），禁页内裸 hex；
//           月/周视图日期格可点击并共享「选中日」，今日高亮；
//           月视图首尾的非当月补格只显日期数字（45% 弱化、不可点）；
//           底部「AI 深度解读（会员）」绑定解锁引导弹窗（UnlockGuideModal）；
//           年视图为纯示意，格不可点（非 button）；
//           信息减负（2026-08-22 六律）：月格只留 日期+趋势点+干支，
//           短句说明统一归入选中日详情行（信息不丢、位置归一）；
//           月份导航支持跨月（数据仅覆盖 2026-08，其余月份走「整理中」空态）；
//           页内免责句删除（律一：全局页脚 UserLayout 已有全站标准句）
// ============================================================

import { useMemo, useState } from 'react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Icon } from '../components/ui/Icon'
import { UnlockGuideModal } from '../components/ui/UnlockGuideModal'
import { calendarMonth, calendarMeta, calendarPaddingBefore, calendarPaddingAfter } from '../mocks/calendar'

type ViewMode = 'week' | 'month' | 'year'

// 趋势点配色（设计令牌类，与 UI 规范 §1.1 色板一致；不再用裸 hex）
// 吉=品牌绿、平=墨色辅助（ink-muted）、忌=语义红
const trendClass = {
  吉: 'bg-green',
  平: 'bg-ink-muted',
  忌: 'bg-red',
} as const

// 趋势文字的底线 tone（图例/周视图 Badge 用）
const trendTone = { 吉: 'good-soft', 平: 'neutral-soft', 忌: 'bad-soft' } as const

/** 「今天」取哪一天（日历 month 为 2026-08；原型固定取 19 作示意今日） */
const TODAY_DAY = 19

/**
 * 周视图取「今天所在的周」：mock 月历按周一打头平铺，
 * 今天在第 Math.floor((TODAY_DAY-1)/7)+1 行，取该行 7 天（不再固定切前 7 天导致今日高亮消失）
 */
const WEEK_START = Math.floor((TODAY_DAY - 1) / 7) * 7 + 1
const WEEK_DAYS = calendarMonth.slice(WEEK_START - 1, WEEK_START + 6)

/** 给日期格一个语义化无障碍 label 前缀 */
function dayKey(day: number) {
  return `${day} 日`
}

/** 基准月拆解（calendarMeta.month = '2026-08'）：跨月导航的目标月份由它加偏移推算 */
const [BASE_YEAR, BASE_MONTH] = calendarMeta.month.split('-').map(Number)

/**
 * 目标月份标签：基准月 + 偏移月数，返回 'YYYY-MM'。
 * 跨年正确性靠 Date 的月份进位（如 2026-12 + 1 → 2027-01）。
 */
function monthLabelOf(offset: number) {
  const d = new Date(BASE_YEAR, BASE_MONTH - 1 + offset, 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export function Calendar() {
  const [view, setView] = useState<ViewMode>('month')
  // 选中日（月/周视图共享；默认选中今天）
  const [selectedDay, setSelectedDay] = useState<number>(TODAY_DAY)
  // 解锁引导弹窗开关（点锁定「AI 深度解读」才打开）
  const [unlockOpen, setUnlockOpen] = useState(false)
  // 跨月导航偏移（0 = 基准月 2026-08）。mock 数据只覆盖基准月，
  // 其余月份渲染「整理中」空态——按钮保持可用（真交互），空态诚实说明数据边界
  const [monthOffset, setMonthOffset] = useState(0)
  const hasMonthData = monthOffset === 0
  const monthLabel = monthLabelOf(monthOffset)

  // 当前选中日的完整数据
  const selected = useMemo(() => calendarMonth.find((d) => d.day === selectedDay), [selectedDay])

  // 当日趋势提示（单一来源正确拼接：月份 · 日 · 趋势，展示行不再重复拼「日」）
  const dayTip = selected ? `${calendarMeta.month} · ${selected.day} 日 · ${selected.trend}` : null

  return (
    <div className="container-page py-5">
      <div className="section-heading">
        <div>
          <h1 className="page-title text-ink mt-2 mb-1">运势日历</h1>
          <p className="text-base text-ink-secondary">{calendarMeta.month} · 基于{calendarMeta.school}喜忌评估</p>
        </div>
        {/* 月/周/年分段控件：唯一选中态 = 绿字 + 底部 3px 绿条 + 700（UI 规范 §1 当前项标记纪律） */}
        <div className="flex gap-1 border border-line-soft rounded-md overflow-hidden bg-paper-soft" role="group" aria-label="切换视图">
          {(['week', 'month', 'year'] as ViewMode[]).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              aria-pressed={view === v}
              className={`px-3 py-1.5 text-2xs transition-colors border-b-marker ${view === v ? 'border-green text-green font-bold' : 'border-transparent text-ink-secondary hover:text-green'}`}
            >
              {v === 'week' ? calendarMeta.weekView : v === 'month' ? calendarMeta.monthView : calendarMeta.yearView}
            </button>
          ))}
        </div>
      </div>

      {/* 今日 / 选中日趋势提示（无障碍 status，点选/切换后即时更新）：
          直接展示该日的趋势与一句话说明，不再硬拼「{branch}水润局」；
          短句说明归一到这一行（月格内不再重复渲染）；
          跨月浏览（该月无数据）时隐藏，避免上方显示基准月的选中日造成错位 */}
      {monthOffset === 0 && selected && (
        <div role="status" aria-live="polite" className="mt-4 flex items-center gap-2 text-sm text-ink-secondary">
          <span className={`w-2.5 h-2.5 rounded-full ${trendClass[selected.trend]}`} aria-hidden="true" />
          <span>
            {dayTip} · <span className="text-ink">{selected.hint}</span>
          </span>
        </div>
      )}

      <Card bordered padding="lg" className="mt-4">
        {view === 'month' && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4 text-2xs">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5"><span className={`w-3 h-3 rounded-full ${trendClass.吉}`} aria-hidden="true" /><span className="text-ink">吉</span></div>
                <div className="flex items-center gap-1.5"><span className={`w-3 h-3 rounded-full ${trendClass.平}`} aria-hidden="true" /><span className="text-ink">平</span></div>
                <div className="flex items-center gap-1.5"><span className={`w-3 h-3 rounded-full ${trendClass.忌}`} aria-hidden="true" /><span className="text-ink">忌</span></div>
              </div>
              {/* 跨月导航（2026-08-22 信息减负轮）：纯图标按钮走公共 .icon-btn 容器（34×34，质感律一）。
                  数据仅覆盖基准月，其余月份渲染空态——按钮不做 disabled，保持「真交互 + 诚实空态」 */}
              <div className="flex items-center gap-2" role="group" aria-label="切换月份">
                <button className="icon-btn" type="button" aria-label="上一月" onClick={() => setMonthOffset((v) => v - 1)}>
                  <Icon name="back" size={16} />
                </button>
                <span className="num text-xs font-bold text-ink" aria-live="polite">{monthLabel}</span>
                <button className="icon-btn" type="button" aria-label="下一月" onClick={() => setMonthOffset((v) => v + 1)}>
                  <Icon name="arrow" size={16} />
                </button>
              </div>
            </div>
            {hasMonthData ? (
              <div className="grid grid-cols-7 gap-2">
              {['一', '二', '三', '四', '五', '六', '日'].map((w) => (
                // 周标题是辅助刻度（质感五律律四）：11px + 字距 .04em 弱化为次级墨，
                // 与 15px 日期数字拉开层级；数值为质感轮批次 F4 规格（单字短标签例外档）
                <div key={w} className="text-[11px] tracking-[.04em] text-ink-secondary text-center py-1 serif-title">{w}</div>
              ))}
              {/* 非当月补格（律四分层）：上月尾部/下月头部只显日期数字，整体透明度 45% 弱化；
                  仅作月历参考、不承载趋势，故为纯展示 div 而非可点 button（同年视图先例） */}
              {calendarPaddingBefore.map((p) => (
                <div key={`before-${p.label}`} aria-label={`${p.label}，非本月`} className="paper-card p-2 min-h-[72px] opacity-[.45]">
                  <span className="num flex items-center justify-center text-sm w-7 h-7 rounded-full text-ink">{p.day}</span>
                </div>
              ))}
              {calendarMonth.map((d) => {
                const isToday = d.day === TODAY_DAY
                const isSelected = d.day === selectedDay
                return (
                  <button
                    key={d.day}
                    type="button"
                    aria-current={isToday ? 'date' : undefined}
                    aria-label={`${dayKey(d.day)} ${d.stem}${d.branch}，${d.trend}：${d.hint}`}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedDay(d.day)}
                    /* 格子本身不再承载今日/选中态（原 ring+浅绿底撤掉），
                       状态全部集中到日期数字上，月格保持纸面干净（质感五律律四分层）；
                       格高 72 / 内边距 8 / 格距 8 均为 8 倍数（律三） */
                    className="paper-card p-2 min-h-[72px] text-left transition-shadow cursor-pointer hover:paper-card-hover"
                  >
                    <div className="flex items-center justify-between">
                      {/* 日期数字三态（质感五律批次 F4 规格）：
                          普通 = 15px 墨色主信息；今日 = 2px 绿描边圆圈不填充；
                          选中 = 实底 --green 纸白字；数字一律 tabular-nums（律二 .num） */}
                      <span className={`num flex items-center justify-center text-sm w-7 h-7 rounded-full ${isSelected ? 'bg-green text-paper-on-dark font-bold' : isToday ? 'border-2 border-green text-green font-bold' : 'text-ink'}`}>{d.day}</span>
                      <span className={`w-2.5 h-2.5 rounded-full ${trendClass[d.trend]}`} aria-hidden="true" />
                    </div>
                    {/* 律三/律四：格内只留 日期+趋势点+干支 三类信息；
                        短句说明上移到选中日详情行统一展示（信息不丢、位置归一），
                        无障碍 label 仍带完整短句保证读屏等价 */}
                    <div className="serif-title text-sm text-ink mt-1">{d.stem}{d.branch}</div>
                  </button>
                )
              })}
              {/* 非当月补格（下月头部），规格同上：日期数字 + 45% 弱化，不可点 */}
              {calendarPaddingAfter.map((p) => (
                <div key={`after-${p.label}`} aria-label={`${p.label}，非本月`} className="paper-card p-2 min-h-[72px] opacity-[.45]">
                  <span className="num flex items-center justify-center text-sm w-7 h-7 rounded-full text-ink">{p.day}</span>
                </div>
              ))}
              </div>
            ) : (
              /* 跨月空态：该月无示意数据——诚实告知 + 一键回基准月（路径闭环），
                 文案风格对齐全站「整理中」空态先例（名人库/学习详情） */
              <div className="paper-card p-6 text-center" role="status">
                <p className="text-sm text-ink-secondary">{monthLabel} 的每日趋势整理中</p>
                <p className="mt-1 text-3xs text-ink-muted">原型示意数据目前覆盖 {calendarMeta.month}，其余月份上线后由排盘引擎逐日生成</p>
                <Button variant="secondary" size="sm" className="mt-3" onClick={() => setMonthOffset(0)}>
                  回到 {calendarMeta.month}
                </Button>
              </div>
            )}
          </>
        )}
        {view === 'week' && (
          <div className="space-y-2">
            {/* 周视图取今天所在的那一行（WEEK_START 由 TODAY_DAY 推导），今日高亮保持可见 */}
            <p className="text-base text-ink-secondary mb-2">本周（{calendarMeta.month} · {WEEK_START}–{WEEK_START + WEEK_DAYS.length - 1} 日）</p>
            {WEEK_DAYS.map((d) => {
              const isToday = d.day === TODAY_DAY
              const isSelected = d.day === selectedDay
              return (
                <button
                  key={d.day}
                  type="button"
                  aria-current={isToday ? 'date' : undefined}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedDay(d.day)}
                  className={`flex items-center justify-between w-full paper-card p-3 text-left transition-shadow cursor-pointer hover:paper-card-hover ${isToday ? 'ring-2 ring-green border-green-line-soft' : ''} ${isSelected ? 'bg-green-soft' : ''}`}
                >
                  <div className="flex items-center gap-3">
                    {/* 周视图数字与大格同律：tabular-nums 等宽对齐（律二 .num） */}
                    <span className={`num serif-title text-xl w-8 text-center ${isToday ? 'text-green' : 'text-ink'}`}>{d.day}</span>
                    <span className="text-base text-ink serif-title">{d.stem}{d.branch}</span>
                  </div>
                  <Badge tone={trendTone[d.trend]}>{d.trend} · {d.hint}</Badge>
                </button>
              )
            })}
          </div>
        )}
        {view === 'year' && (
          <div className="text-center text-base text-ink-secondary py-8">
            年视图（原型示意：切换月历缩略，格不可点）
            <div className="mt-4 grid grid-cols-4 md:grid-cols-6 gap-2">
              {Array.from({ length: 12 }, (_, i) => (
                <div key={i} className="paper-card p-2 text-center">
                  <div className="text-2xs text-ink-secondary">{i + 1} 月</div>
                  <div className="mt-1 flex justify-center gap-0.5">
                    {Array.from({ length: 5 }, (_, j) => (
                      <span key={j} className={`w-1.5 h-1.5 rounded-full ${trendClass[['吉', '平', '忌'][(i + j) % 3] as keyof typeof trendClass]}`} aria-hidden="true" />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>

      <div className="text-center mt-5">
        <Button variant="locked" onClick={() => setUnlockOpen(true)}>{calendarMeta.aiUnlock}</Button>
      </div>

      {/* 页内免责句已删除（信息减负律一）：全站标准句只在全局页脚（UserLayout）一处 */}

      {/* 解锁引导弹窗（UnlockGuideModal 内部已用 useOverlay 桥接 Esc / 外部点击 / 焦点陷阱） */}
      <UnlockGuideModal
        open={unlockOpen}
        onClose={() => setUnlockOpen(false)}
        featureName={calendarMeta.aiUnlock}
        benefit="点选任一天查看当日干支方向提示；解锁后可查看逐日 AI 深度解读"
      />
    </div>
  )
}