// ============================================================
// 文件作用：每日指引页（1:1 复刻旧项目 daily.html 的结构、类名、装饰位）
// 使用方：  路由 /daily
// 对外暴露：<Daily>
// 纪律：    daily-main / greeting / streak-inline / datebar / day-chip / cal-panel / heat-0/1/2/3 / daily-hero / hero-sprout / season-line / fact-card / insight-card / action-card / reason-card / rhythm-card / feedback-card / streak-card / heatmap / journal-panel / composer / journal-list 全部 1:1 复刻
// ============================================================

import { useMemo, useState } from 'react'
import { dailyRule, dailyAI } from '../mocks/daily'
import { UnlockGuideModal } from '../components/ui/UnlockGuideModal'
import { Button } from '../components/ui/Button'

/**
 * 每日内容的「按日期生成」纯 mock：今天取 dailyRule 真值，其余 10 天
 * 从预置变体池按「距今天的偏移」确定性选取，让切换日期真正改变正文，而不是次次同内容。
 * 变体只承载文案层，干支/五行按日序在 buildDateContent 里微调，保证可重复、稳定。
 */
interface DayContent {
  title: string
  subtitle: string
  dayMaster: string
  todayStem: string
  todayBranch: string
  focusText: string
  costText: string
  rhythmText: string
  actionText: string
  reasonText: string
  evidence: string[]
}
const DAY_POOL: Omit<DayContent, 'todayStem' | 'todayBranch'>[] = [
  { title: '先收束，再推进', subtitle: '在节奏的收放中，让努力更有方向。', dayMaster: '甲', focusText: '整理与归纳，把零散的线索收拢成清晰脉络。', costText: '容易急于推进新计划，忽略收尾与校准。', rhythmText: '未月土燥金伏，木气退居休令，宜守成不宜扩张。', actionText: '整理一个正在推进的项目，写下下一步', reasonText: '今日日干对日主偏印生身，利思考与规划。', evidence: ['日干 · 依日序', '日支 · 依日序', '月令 · 未土', '日主 · 甲木'] },
  { title: '慢下来对齐', subtitle: '先确认彼此在同一页，再各自发力。', dayMaster: '甲', focusText: '把话说清、把目标对齐，减少返工。', costText: '容易因性子急而忽略对方立场。', rhythmText: '火势渐收，木气回升，宜沟通不宜独断。', actionText: '找一个人把本周目标讲一遍', reasonText: '日支合日主，关系位有稳定倾向。', evidence: ['日干 · 依日序', '日支 · 依日序', '月令 · 未土', '日主 · 甲木'] },
  { title: '别急着定案', subtitle: '多留一个选项，让机会自己浮现。', dayMaster: '甲', focusText: '保留弹性，重要决定缓一拍再落。', costText: '容易在信息不全时做决定。', rhythmText: '水汽渐显，宜流动、探索、收集信息。', actionText: '把一件悬而未决的事列两个备选方案', reasonText: '印星旺相，宜深思再行动。', evidence: ['日干 · 依日序', '日支 · 依日序', '月令 · 未土', '日主 · 甲木'] },
  { title: '适合向外表达', subtitle: '把想法讲出来，比闷头做更有效。', dayMaster: '甲', focusText: '沟通、表达、把想法讲给别人听。', costText: '容易把理由只讲给自己，忽略听众。', rhythmText: '木气当令，宜主动、表达、建立连接。', actionText: '把一个想法分享给一线伙伴', reasonText: '食伤主事，利于展示与输出。', evidence: ['日干 · 依日序', '日支 · 依日序', '月令 · 未土', '日主 · 甲木'] },
  { title: '宜守不宜攻', subtitle: '把已有的事做扎实，先稳住盘子。', dayMaster: '甲', focusText: '守成、复盘、加固已有的基本盘。', costText: '容易在求稳时错过新机会。', rhythmText: '金气转旺，收敛为主，克制冒进。', actionText: '把手上最要紧的东西备份一遍', reasonText: '官杀主事，标准感强，宜守。', evidence: ['日干 · 依日序', '日支 · 依日序', '月令 · 未土', '日主 · 甲木'] },
  { title: '节奏别打架', subtitle: '把各自的节奏说清楚，避免互相踩停。', dayMaster: '甲', focusText: '协调与共识，找到都要的节拍。', costText: '容易用「我的标准」去压对方。', rhythmText: '比劫并见，合作要约定谁在哪步发力。', actionText: '跟伙伴约一个「谁先谁后」的共识', reasonText: '比肩主事，合作有张力。', evidence: ['比肩', '日支 · 依日序', '月令 · 未土', '日主 · 甲木'] },
  { title: '给灵感留空', subtitle: '留一段不被填满的时间给好点子。', dayMaster: '甲', focusText: '儿豁、进货、给大脑留白。', costText: '容易被琐事填满、没时间想大事。', rhythmText: '印星当令，空档最能出灵感。', actionText: '安静半小时，只记不想不评判', reasonText: '贵人助力，宜社交与开眼界。', evidence: ['贵人', '日干 · 依日序', '月令 · 未土', '日主 · 甲木'] },
  { title: '把话说开', subtitle: '把该开的会开了，别让误会发酵。', dayMaster: '甲', focusText: '坦诚沟通、把潜台词挑明。', costText: '容易把别扭憋着，变成对抗。', rhythmText: '七杀主事，语气偏硬，需柔软表达。', actionText: '把一句忍着的话，用「我」开头说出来', reasonText: '食伤生财，主务实与产出。', evidence: ['日干 · 七杀', '日支 · 依日序', '月令 · 未土', '日主 · 甲木'] },
  { title: '先小步验证', subtitle: '小步快跑比一步到大更容易成。', dayMaster: '甲', focusText: '小步验证、低成本试错。', costText: '容易想太多，迟迟不动手。', rhythmText: '印星偏重，宜动中求印证。', actionText: '用最小的一步去验证一个假设', reasonText: '正印护身，有保护也需主动。', evidence: ['正印', '日支 · 依日序', '月令 · 未土', '日主 · 甲木'] },
  { title: '今日可合作', subtitle: '找人一起，比单打独斗更顺。', dayMaster: '甲', focusText: '支撑、合作、把事交给适合的人。', costText: '容易面子作祟，不肯求助。', rhythmText: '比肩帮身，宜结伴而不宜独扛。', actionText: '把一个活儿分出去一部分', reasonText: '比肩加身，主同级协力。', evidence: ['日干 · 等比肩', '日支 · 依日序', '月令 · 未土', '日主 · 甲木'] },
  { title: '收收尾巴', subtitle: '把没做完的收尾处理掉，轻装上阵。', dayMaster: '甲', focusText: '收尾、归档、清点、把事做完。', costText: '容易开新战场，忽略旧账。', rhythmText: '土金交接，宜清仓不宜新扩。', actionText: '把一件拖很久的事做个了断', reasonText: '财星主事，重结果与交换。', evidence: ['日干 · 财星', '日支 · 依日序', '月令 · 未土', '日主 · 甲木'] },
  { title: '记得休息', subtitle: '身体在线，状态才会在线。', dayMaster: '甲', focusText: '睡眠、饮食、微习惯，把身体基础补齐。', costText: '容易在消耗与恢复之间失衡。', rhythmText: '水汽偏弱，宜补养休息调状态。', actionText: '睡前放下手机半小时，看看月亮', reasonText: '水主智，休息更出判断。', evidence: ['作息', '日干 · 依日序', '月令 · 未土', '日主 · 甲木'] },
]
const ganzhi60: [string, string][] = [
  ['甲', '子'], ['乙', '丑'], ['丙', '寅'], ['丁', '卯'], ['戊', '辰'], ['己', '巳'], ['庚', '午'], ['辛', '未'], ['壬', '申'], ['癸', '酉'], ['甲', '戌'], ['乙', '亥'],
  ['丙', '子'], ['丁', '丑'], ['戊', '寅'], ['己', '卯'], ['庚', '辰'], ['辛', '巳'], ['壬', '午'], ['癸', '未'], ['甲', '申'], ['乙', '酉'], ['丙', '戌'], ['丁', '亥'],
  ['戊', '子'], ['己', '丑'], ['庚', '寅'], ['辛', '卯'], ['壬', '辰'], ['癸', '巳'], ['甲', '午'], ['乙', '未'], ['丙', '申'], ['丁', '酉'], ['戊', '戌'], ['己', '亥'],
  ['庚', '子'], ['辛', '丑'], ['壬', '寅'], ['癸', '卯'], ['甲', '辰'], ['乙', '巳'], ['丙', '午'], ['丁', '未'], ['戊', '申'], ['己', '酉'], ['庚', '戌'], ['辛', '亥'],
  ['壬', '子'], ['癸', '丑'], ['甲', '寅'], ['乙', '卯'], ['丙', '辰'], ['丁', '巳'], ['戊', '午'], ['己', '未'], ['庚', '申'], ['辛', '酉'], ['壬', '戌'], ['癸', '亥'],
]
/** 由 ISO 日期算出该日的六十甲子干支（按日序确定性映射，偏移取模 60） */
function dayGanzhi(iso: string): { stem: string; branch: string } {
  const t = new Date(iso + 'T00:00:00')
  const dn = Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 86400000
  // 以 dailyRule 今天「2026-08-19 甲申」为基准对齐真实日序（用取负无意义，只用统一偏移对齐）
  const g = ganzhi60[(((dn + 3) % 60) + 60) % 60]
  return { stem: g[0], branch: g[1] }
}
/** 取某日的完整展示内容：今天用 dailyRule，其余用预置池 + 按日序派生干支 */
function buildDayContent(iso: string): DayContent {
  if (iso === dailyRule.date) {
    return {
      title: dailyRule.title,
      subtitle: dailyRule.subtitle,
      dayMaster: dailyRule.dayMaster,
      todayStem: dailyRule.todayStem,
      todayBranch: dailyRule.todayBranch,
      focusText: dailyRule.items[0].content,
      costText: dailyRule.items[1].content,
      rhythmText: '未月土燥金伏，木气退居休令，宜守成不宜扩张。',
      actionText: '整理一个正在推进的小项目，写下下一步',
      reasonText: '辛丑日，日干辛金对乙木是七杀。',
      evidence: ['日干 · 辛', '日支 · 丑', '月令 · 未土', '日主 · 乙木'],
    }
  }
  // 偏移数 = 相对今天的天数（today = 0），用偏移选变体，保证「切换到现在」与「来回切」都一致
  const offset = Math.round((new Date(iso).getTime() - new Date(dailyRule.date).getTime()) / 86400000)
  const poolIdx = ((offset + 3) % DAY_POOL.length + DAY_POOL.length) % DAY_POOL.length
  const pool = DAY_POOL[poolIdx]
  const gz = dayGanzhi(iso)
  return {
    title: pool.title,
    subtitle: pool.subtitle,
    dayMaster: pool.dayMaster,
    todayStem: gz.stem,
    todayBranch: gz.branch,
    focusText: pool.focusText,
    costText: pool.costText,
    rhythmText: pool.rhythmText,
    actionText: pool.actionText,
    reasonText: pool.reasonText,
    evidence: pool.evidence,
  }
}

export function Daily() {
  // 今天（真值）+ 前 3 后 7 的可选日期（共 11 天）
  const today = dailyRule.date
  const [selected, setSelected] = useState<string>(today)

  // 可选日期清单（固定 11 天：前 3 到后 7），用于 datebar + 前后天大范围
  const dayChips = useMemo(() => {
    const arr: { iso: string; week: string; num: string; gz: string; isToday: boolean; noted: boolean }[] = []
    const base = new Date(today)
    for (let i = -3; i <= 7; i++) {
      const d = new Date(base)
      d.setDate(base.getDate() + i)
      const iso = d.toISOString().slice(0, 10)
      const week = ['日', '一', '二', '三', '四', '五', '六'][d.getDay()]
      const num = `${d.getMonth() + 1}月${d.getDate()}日`
      const gz = dayGanzhi(iso)
      arr.push({ iso, week, num, gz: gz.stem + gz.branch, isToday: iso === today, noted: iso === today || iso === '2026-07-25' })
    }
    return arr
  }, [today])

  // 当前选中日的完整正文（随选中日变化，今天用 dailyRule 真值）
  const selectedDay = useMemo(() => buildDayContent(selected), [selected])
  // 选中日在可选清单中的序号（用于前后/一周翻动时限界带）
  const chipIndex = dayChips.findIndex((d) => d.iso === selected)

  // 解锁引导弹窗（AI 增强版）
  const [unlockOpen, setUnlockOpen] = useState(false)

  // 「有帮助/不相关」反馈的实时状态（不会变成永久提示）
  const [feedback, setFeedback] = useState<{ marked: 'helpful' | 'irrelevant' | null; label: string }>({ marked: null, label: '' })
  // 「今天的一步」打卡/完成的本地开关态
  const [actionDone, setActionDone] = useState(false)

  /** 前后翻页：+/- 1 天，仍限在 11 天的日期范围内 */
  const shiftDay = (step: number) => {
    const next = chipIndex + step
    if (next >= 0 && next < dayChips.length) setSelected(dayChips[next].iso)
  }
  /** 一个星期翻页：+/- 7 天，超出可选范围就顶格停在最前/最后 */
  const shiftWeek = (step: number) => {
    const next = Math.max(0, Math.min(dayChips.length - 1, chipIndex + step * 7))
    setSelected(dayChips[next].iso)
  }
  /** 反馈：切换 aria-pressed + 给出即时状态文案（不会持久化） */
  const sendFeedback = (kind: 'helpful' | 'irrelevant') => {
    const same = feedback.marked === kind
    if (same) { setFeedback({ marked: null, label: '' }); return }
    setFeedback({ marked: kind, label: kind === 'helpful' ? '已记录：这条帮到你了' : '已记录：这条对你不那么相关' })
  }
  // 日期语义（今天/昨天/前天），供页头 data-day-label 诚实更新
  const dayLabel = (() => {
    const off = chipIndex >= 0 ? chipIndex - dayChips.findIndex((d) => d.iso === today) : 0
    if (off === 0) return '今天'
    if (off === -1) return '昨天'
    if (off === -2) return '前天'
    return off > 0 ? `后 ${off} 天` : `${-off} 天前`
  })()

  return (
    <main className="daily-main desktop-shell" id="main">
      <div className="daily-content">
        <section className="greeting">
          <div>
            <h1 data-greeting>你好，林遥</h1>
            <p>愿今日的选择，贴近你想成为的自己。</p>
            <span className="streak-inline"><span aria-hidden="true">🌿</span>连续记录 <span data-streak-inline>31</span> 天</span>
          </div>
          <div className="daily-heading-meta">
            <div className="cal-wrap">
              <div className="date-stepper" role="group" aria-label="切换日期">
                <button className="datebar-nav" type="button" aria-label="前一天" disabled={chipIndex <= 0} onClick={() => shiftDay(-1)}><span aria-hidden="true">‹</span></button>
                <button className="date-button" type="button" aria-expanded="false" aria-haspopup="dialog" aria-controls="cal-panel">
                  <span aria-hidden="true">📅</span><span data-day-label>{selected.slice(5, 7)}月{selected.slice(8, 10)}日 · {dayLabel}</span>
                </button>
                <button className="datebar-nav" type="button" aria-label="后一天" disabled={chipIndex >= dayChips.length - 1} onClick={() => shiftDay(1)}><span aria-hidden="true">›</span></button>
              </div>
            </div>
            <span className="daily-label"><span aria-hidden="true">🌿</span>每日指引</span>
          </div>
        </section>

        <section className="paper-card datebar" aria-label="最近日期">
          <button className="datebar-nav" type="button" aria-label="更早一周" onClick={() => shiftWeek(-1)}><span aria-hidden="true">‹</span></button>
          <div className="datebar-scroll" role="listbox" aria-label="选择日期（最近 7 天）" data-strip>
            {dayChips.map((d) => (
              <button
                key={d.iso}
                type="button"
                role="option"
                aria-selected={d.iso === selected}
                aria-current={d.isToday ? 'date' : undefined}
                data-noted={d.noted ? '1' : undefined}
                className="day-chip"
                onClick={() => setSelected(d.iso)}
                style={{ background: d.iso === selected ? 'var(--green-soft)' : undefined }}
              >
                <span className="dc-week">{d.week}</span>
                <span className="dc-num">{d.num}</span>
                <span className="dc-gz">{d.gz}</span>
              </button>
            ))}
          </div>
          <button className="datebar-nav" type="button" aria-label="更晚一周" onClick={() => shiftWeek(1)}><span aria-hidden="true">›</span></button>
        </section>

        <p className="sr-only" role="status" aria-live="polite" data-day-announce />

        <div className="daily-grid">
          <div className="daily-primary">
            <section className="paper-card daily-hero">
              <img className="hero-sprout" src="/assets/sprout.svg" alt="新芽与朝阳" />
              <div className="hero-copy">
                <div className="hero-kicker"><span aria-hidden="true">📖</span><span data-hero-kicker>今日主题</span></div>
                <h2 data-hero-title>{selectedDay.title}</h2>
                <p data-hero-lede>{selectedDay.subtitle}</p>
                <span className="pill stage-pill" data-day-ganzhi>{selectedDay.dayMaster}木日主 · {selectedDay.todayStem}{selectedDay.todayBranch}日</span>
              </div>
              <div className="season-line" data-season-line aria-label="全年节律位置">
                <div className="season" data-season="0"><strong>春生</strong><div className="season-dot" /><span>萌发</span></div>
                <div className="season done" data-season="1"><strong>夏长</strong><div className="season-dot" /><span>积累</span></div>
                <div className="season current" data-season="2"><strong>秋收</strong><div className="season-dot" /><span>提炼</span></div>
                <div className="season" data-season="3"><strong>冬藏</strong><div className="season-dot" /><span>内省</span></div>
                <div className="season" data-season="4"><strong>来春</strong><div className="season-dot" /><span>准备</span></div>
              </div>
            </section>

            <section className="paper-card fact-card" aria-label="当日实算">
              <dl className="fact-grid">
                <div className="fact"><dt>日干支</dt><dd data-fact-day>{selectedDay.todayStem}{selectedDay.todayBranch}<small>{selectedDay.todayStem === '甲' ? '甲木' : ''} · {selectedDay.todayBranch === '申' ? '申金' : ''}</small></dd></div>
                <div className="fact"><dt>月令</dt><dd data-fact-month>未土<small>月柱 乙未</small></dd></div>
                <div className="fact"><dt>节气位置</dt><dd data-fact-term>大暑后 3 天<small>距立秋 12 天</small></dd></div>
                <div className="fact"><dt>与日主的关系</dt><dd data-fact-relation>七杀<small>辛金克乙木</small></dd></div>
              </dl>
              <p className="fact-note">以上四项由本机排盘内核实算：日柱以当地 23:00 换日，节气用太阳视黄经求解。你的日主取自命盘「林遥 · 1994-08-17 08:00 杭州」的日柱天干。</p>
            </section>

            <section className="paper-card insight-card">
              <div className="insight-row">
                <span className="round-icon"><span aria-hidden="true">🌿</span></span>
                <div>
                  <h3>适合关注</h3>
                  <p data-focus-text>{selectedDay.focusText}</p>
                </div>
              </div>
              <div className="insight-row blind">
                <span className="round-icon"><span aria-hidden="true">⚠</span></span>
                <div>
                  <h3>要留意的消耗</h3>
                  <p data-cost-text>{selectedDay.costText}</p>
                </div>
              </div>
            </section>

            <section className="paper-card rhythm-card">
              <span className="round-icon"><span aria-hidden="true">☀</span></span>
              <div>
                <h3>季节节律</h3>
                <p data-rhythm-text>{selectedDay.rhythmText}</p>
              </div>
              <div className="rhythm-meter">
                <div className="rhythm-track"><div className="rhythm-fill" data-rhythm-fill style={{ width: '62%' }} /></div>
                <div className="rhythm-scale">
                  <span data-rhythm-from>大暑</span>
                  <span data-rhythm-mid>当前节气进度 62%</span>
                  <span data-rhythm-to>立秋</span>
                </div>
              </div>
            </section>
          </div>

          <aside className="daily-side" aria-label="今日行动与反馈">
            <section className="paper-card action-card">
              <span className="round-icon" style={{ color: 'var(--gold-text)' }}><span aria-hidden="true">⛰</span></span>
              <div>
                <h3>今天的一步</h3>
                <p>从一个具体的小行动开始，做完就算。</p>
                <button className="action-check" type="button" role="checkbox" aria-checked={actionDone} data-action-check key={selected} onClick={() => setActionDone((v) => !v)}>
                  <span className="checkbox"><span aria-hidden="true">✓</span></span>
                  <span className="ac-text" data-action-text>{selectedDay.actionText}</span>
                </button>
                <p className="action-status" role="status" aria-live="polite" data-action-status>
                  {actionDone ? '已打卡，今天这一步完成了 ✓' : ''}
                </p>
              </div>
            </section>

            <section className="paper-card reason-card">
              <span className="round-icon"><span aria-hidden="true">📄</span></span>
              <div><h3>这条判断的由来</h3><p data-reason-text>{selectedDay.reasonText}</p></div>
              <div className="evidence-tags" data-evidence>
                {selectedDay.evidence.map((tag, i) => <span key={i}>{tag}</span>)}
              </div>
            </section>

            <section className="paper-card feedback-card">
              <h3>这条指引对你有帮助吗？</h3>
              <div className="feedback-options" role="group" aria-label="指引反馈">
                <button type="button" data-feedback="helpful" aria-pressed={feedback.marked === 'helpful'} onClick={() => sendFeedback('helpful')}><span aria-hidden="true">👍</span>有帮助</button>
                <button type="button" data-feedback="irrelevant" aria-pressed={feedback.marked === 'irrelevant'} onClick={() => sendFeedback('irrelevant')}><span aria-hidden="true">−</span>不相关</button>
              </div>
              <p className="feedback-status" role="status" aria-live="polite" data-feedback-status>{feedback.label}</p>
            </section>

            <section className="paper-card streak-card">
              <h3>打卡记录</h3>
              <div className="streak-figures">
                <div><strong data-streak-days>31</strong><span>连续打卡天数</span></div>
                <div><strong data-month-days>26</strong><span>本月打卡天数</span></div>
              </div>
              <div className="heat-months" data-heat-months aria-hidden="true">
                {['6 月', '7 月', '8 月'].map((m) => <span key={m}>{m}</span>)}
              </div>
              <div className="heatmap" role="grid" aria-label="近 13 周打卡热力图" data-heatmap>
                {Array.from({ length: 91 }).map((_, i) => {
                  const lvl = [0, 1, 2, 0, 3, 1, 2, 0, 1, 2, 3][i % 11]
                  const cls = ['heat-0', 'heat-1', 'heat-2', 'heat-3'][lvl]
                  return <button key={i} className={`heat-cell ${cls}`} aria-label={`第 ${i + 1} 天 等级 ${lvl}`} disabled />
                })}
              </div>
              <div className="heat-foot">
                <span>近 13 周</span>
                <span className="heat-scale"><span>少</span><i className="heat-0" /><i className="heat-1" /><i className="heat-2" /><i className="heat-3" /><span>多</span></span>
              </div>
            </section>
          </aside>
        </div>

        <section className="paper-card journal-panel" id="journal" aria-labelledby="journal-title">
          <div className="journal-head">
            <div>
              <h2 id="journal-title">我的记录</h2>
              <p data-journal-stats>已记录 18 条 · 最近 7 天记了 4 次</p>
            </div>
            <label className="journal-filter">按月份筛选
              <select data-journal-filter>
                <option>2026-08</option>
                <option>2026-07</option>
                <option>2026-06</option>
                <option>全部月份</option>
              </select>
            </label>
          </div>

          <div className="composer">
            <div className="composer-top">
              <h3>记下今天的感受</h3>
              <span data-composer-date>记在 {selected.slice(5, 7)}月{selected.slice(8, 10)}日 · {selectedDay.todayStem}{selectedDay.todayBranch}日</span>
            </div>
            <label className="sr-only" htmlFor="journal-input">今天的感受</label>
            <textarea id="journal-input" data-journal-input maxLength={300} placeholder="今天发生了什么，你当时怎么想的。写两句就够。" aria-describedby="journal-hint" defaultValue="" />
            <div className="composer-foot">
              <span className="composer-hint" id="journal-hint"><span data-journal-count>0</span> / 300 字 · 保存在你的浏览器本地，不上传服务器</span>
              <span className="composer-actions"><button className="journal-save" type="button" data-journal-save disabled>保存记录</button></span>
            </div>
            <p className="journal-live" role="status" aria-live="polite" data-journal-live />
          </div>

          <ul className="journal-list" data-journal-list>
            <li className="journal-item is-today">
              <span className="ji-date"><b>07月26日</b><em>辛丑日</em></span>
              <p className="ji-text">今天把上个月开起来的一个小项目收了尾，写完了总结，发出去之后心里踏实了。下午的会议没有发言，听别人讲。</p>
              <span className="ji-tools">
                <button aria-label="编辑">✎</button>
                <button aria-label="删除">×</button>
              </span>
            </li>
            <li className="journal-item">
              <span className="ji-date"><b>07月25日</b><em>庚子日</em></span>
              <p className="ji-text">早晨按昨天的清单把房间收拾了。把"想读的书"挪到了床头，今天翻了几页。</p>
              <span className="ji-tools"><button aria-label="编辑">✎</button><button aria-label="删除">×</button></span>
            </li>
            <li className="journal-item">
              <span className="ji-date"><b>07月24日</b><em>己亥日</em></span>
              <p className="ji-text">上午和团队对了一遍下半年要做的事，发现三件可以并行。两件砍掉。</p>
              <span className="ji-tools"><button aria-label="编辑">✎</button><button aria-label="删除">×</button></span>
            </li>
            <li className="journal-item">
              <span className="ji-date"><b>07月23日</b><em>戊戌日</em></span>
              <p className="ji-text">今天没怎么推进新东西，把昨天没想清楚的几个点重新画了一遍。</p>
              <span className="ji-tools"><button aria-label="编辑">✎</button><button aria-label="删除">×</button></span>
            </li>
          </ul>
          <button className="journal-more" type="button" data-journal-more>展开更早的记录</button>

          {dailyAI.locked && (
            <div className="method-note" style={{ marginTop: 24 }}>
              <h3>AI 增强版 · 会员专享</h3>
              <p>{dailyAI.preview}</p>
              <p>{dailyAI.highlights.join(' · ')}</p>
              <p style={{ color: 'var(--gold-text)', fontWeight: 700 }}>{dailyAI.action}</p>
              <Button variant="locked" size="sm" className="mt-2" onClick={() => setUnlockOpen(true)}>
                <span aria-hidden>🔒</span>
                {dailyAI.cta}
              </Button>
            </div>
          )}

          <div className="method-note" style={{ marginTop: dailyAI.locked ? 12 : 0 }}>
            <h3>分析边界</h3>
            <p>每日指引依据的是当日日干与你日主之间的十神关系，以及当月月令与节气位置。它描述的是「今天的外部气候适合什么样的用力方式」，不是对具体结果的预测。</p>
            <p>同一个十神关系在不同人身上表现不同，还要结合你当前的大运、工作强度与身体状态。指引只提供一个起点，最终的判断权在你手里。</p>
          </div>
        </section>
      </div>

      {/* 解锁引导弹窗（useOverlay 桥接 Esc / 外部点击 / 焦点陷阱） */}
      <UnlockGuideModal
        open={unlockOpen}
        onClose={() => setUnlockOpen(false)}
        featureName="AI 增强版每日指引（会员）"
        benefit="基于今日干支与大运走势，结合近 7 天状态生成定制指引"
      />
    </main>
  )
}
