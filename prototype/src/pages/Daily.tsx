// ============================================================
// 文件作用：每日指引页（1:1 复刻旧项目 daily.html 的结构、类名、装饰位）
// 使用方：  路由 /daily
// 对外暴露：<Daily>
// 纪律：    daily-main / greeting / datebar / day-chip / cal-panel / heat-0/1/2/3 / daily-hero / hero-sprout / season-line / fact-card / insight-card / reason-card / rhythm-card / feedback-card / streak-card / heatmap / journal-panel / composer / journal-list 全部 1:1 复刻；
//           hero / 判断由来 / 事实卡三处干支统一由 buildDayContent 单源派生，
//           日主统一林遥盘乙木口径；事实卡为示意推演，不标榜「实算」；
//           打卡态按日期记录，切日不残留；日记输入接活（计数/启用保存），
//           写入类功能一律 toast 占位并明示「原型演示，暂不保存」；
//           信息减负（2026-08-22 六律）：右侧「今天的一步」与「打卡记录」
//           合并为「坚持记录」一卡（打卡数字全页仅此一处，页头徽章已去重）；
//           91 格热力图缩为近 30 天小热力条（示意保留、占地缩小）；
//           「判断由来」说明收进 FoldNote；AI 增强版付费块移出「我的记录」
//           面板成为独立卡（功能与解锁交互不变）；分析边界收进 FoldNote 默认折叠；
//           页内标准免责句删除（律一：全局页脚唯一保留）
// ============================================================

import { useMemo, useState } from 'react'
import {
  dailyRule, dailyAI, buildDayContent, toIsoDate,
  type DayContent,
} from '../mocks/daily'
import { GAN_ELEMENT, ZHI_ELEMENT } from '../mocks/compat'
import { UnlockGuideModal } from '../components/ui/UnlockGuideModal'
import { Icon } from '../components/ui/Icon'
import { Button } from '../components/ui/Button'
import { FoldNote } from '../components/ui/FoldNote'
import { toast } from '../components/ui/Toast'

export function Daily() {
  // 今天（真值）+ 前 3 后 7 的可选日期（共 11 天）
  const today = dailyRule.date
  const [selected, setSelected] = useState<string>(today)

  // 可选日期清单（固定 11 天：前 3 到后 7），用于 datebar + 前后/一周翻动限界。
  // ISO 日期用本地时区安全拼接（不用 toISOString，避免时区偏移一天）
  const dayChips = useMemo(() => {
    const arr: { iso: string; week: string; num: string; gz: string; isToday: boolean; noted: boolean }[] = []
    const base = new Date(today + 'T00:00:00')
    for (let i = -3; i <= 7; i++) {
      const d = new Date(base)
      d.setDate(d.getDate() + i)
      const iso = toIsoDate(d)
      const week = ['日', '一', '二', '三', '四', '五', '六'][d.getDay()]
      const num = `${d.getMonth() + 1}月${d.getDate()}日`
      arr.push({ iso, week, num, gz: '', isToday: iso === today, noted: iso === today || iso === '2026-07-25' })
    }
    // 干支在清单建好后统一派生，保证与正文同一套口径
    for (const chip of arr) {
      const gz = buildDayContent(chip.iso)
      chip.gz = gz.todayStem + gz.todayBranch
    }
    return arr
  }, [today])

  // 当前选中日的完整正文（随选中日变化；hero / 由来 / 事实卡同源取数）
  const selectedDay: DayContent = useMemo(() => buildDayContent(selected), [selected])
  // 选中日在可选清单中的序号（用于前后/一周翻动限界）
  const chipIndex = dayChips.findIndex((d) => d.iso === selected)

  // 解锁引导弹窗（AI 增强版）
  const [unlockOpen, setUnlockOpen] = useState(false)

  // 「有帮助/不相关」反馈的实时状态（不会变成永久提示）
  const [feedback, setFeedback] = useState<{ marked: 'helpful' | 'irrelevant' | null; label: string }>({ marked: null, label: '' })
  // 「今天的一步」打卡态：按日期记录（{iso: done}），切日后互不残留
  const [doneMap, setDoneMap] = useState<Record<string, boolean>>({})
  const actionDone = !!doneMap[selected]

  /** 前后翻页：+/- 1 天，仍限在 11 天的日期范围内 */
  const shiftDay = (step: number) => {
    const next = chipIndex + step
    if (next >= 0 && next < dayChips.length) setSelected(dayChips[next].iso)
  }
  /** 一周翻页：+/- 7 天，超出可选范围就顶格停在最前/最后（按钮同步 disabled） */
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

  // 日记输入：受控草稿，驱动字数与保存按钮可用性（原型不真正写入）
  const [draft, setDraft] = useState('')
  /** 保存记录：原型演示——toast 反馈后清空草稿，不做任何持久化 */
  const handleSave = () => {
    toast.success('原型演示：记录功能暂不保存')
    setDraft('')
  }
  /** 写入类占位动作（编辑/删除/展开更早/月份筛选）：统一 toast 说明 */
  const stubAction = (what: string) => toast.info(`原型演示：「${what}」即将上线`)

  // 日期语义（今天/昨天/前天），供页头诚实更新
  const dayLabel = (() => {
    const off = chipIndex >= 0 ? chipIndex - dayChips.findIndex((d) => d.iso === today) : 0
    if (off === 0) return '今天'
    if (off === -1) return '昨天'
    if (off === -2) return '前天'
    return off > 0 ? `后 ${off} 天` : `${-off} 天前`
  })()

  // 节律条百分比（随所选日期所处节气位置变化）
  const rhythmPct = Math.round(selectedDay.termProgress * 100)
  // 十神关系用词：比劫为「同我」，其余为「对日主」
  const relWord = selectedDay.relationGod === '比肩' || selectedDay.relationGod === '劫财' ? '同' : '对'

  return (
    <main className="daily-main desktop-shell" id="main">
      <div className="daily-content">
        <section className="greeting">
          <div>
            <h1 data-greeting>你好，林遥</h1>
            <p>愿今日的选择，贴近你想成为的自己。</p>
            {/* 连续记录数字已归一到右侧「坚持记录」卡（信息减负律一：页内数字单处展示） */}
          </div>
          <div className="daily-heading-meta">
            <div className="cal-wrap">
              <div className="date-stepper" role="group" aria-label="切换日期">
                {/* 翻日纯图标按钮（律一）：容器规格由 daily.css 的 .datebar-nav 复刻，图标 ≥16px */}
                <button className="datebar-nav" type="button" aria-label="前一天" disabled={chipIndex <= 0} onClick={() => shiftDay(-1)}><Icon name="back" size={16} /></button>
                {/* 纯展示按钮：无日历面板，不带 haspopup/controls/expanded 等失真语义 */}
                <button className="date-button" type="button">
                  <Icon name="calendar" /><span data-day-label>{selected.slice(5, 7)}月{selected.slice(8, 10)}日 · {dayLabel}</span>
                </button>
                <button className="datebar-nav" type="button" aria-label="后一天" disabled={chipIndex >= dayChips.length - 1} onClick={() => shiftDay(1)}><Icon name="arrow" size={16} /></button>
              </div>
            </div>
            <span className="daily-label"><Icon name="leaf" size={20} />每日指引</span>
          </div>
        </section>

        <section className="paper-card datebar" aria-label="最近日期">
          <button className="datebar-nav" type="button" aria-label="更早一周" disabled={chipIndex <= 0} onClick={() => shiftWeek(-1)}><Icon name="back" size={16} /></button>
          {/* 普通工具组语义：多选钮用 aria-pressed 表达选中态，不再伪装 listbox */}
          <div className="datebar-scroll" role="group" aria-label="选择日期" data-strip>
            {dayChips.map((d) => (
              <button
                key={d.iso}
                type="button"
                aria-pressed={d.iso === selected}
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
          <button className="datebar-nav" type="button" aria-label="更晚一周" disabled={chipIndex >= dayChips.length - 1} onClick={() => shiftWeek(1)}><Icon name="arrow" size={16} /></button>
        </section>

        <p className="sr-only" role="status" aria-live="polite" data-day-announce />

        <div className="daily-grid">
          <div className="daily-primary">
            <section className="paper-card daily-hero">
              <img className="hero-sprout" src="/assets/sprout.svg" alt="新芽与朝阳" />
              <div className="hero-copy">
                <div className="hero-kicker"><Icon name="book" size={22} /><span data-hero-kicker>今日主题</span></div>
                <h2 data-hero-title>{selectedDay.title}</h2>
                <p data-hero-lede>{selectedDay.subtitle}</p>
                {/* 与事实卡、判断由来同一数据源的当日干支 */}
                <span className="pill stage-pill" data-day-ganzhi>{selectedDay.dayMasterFull}日主 · {selectedDay.todayStem}{selectedDay.todayBranch}日</span>
              </div>
              <div className="season-line" data-season-line aria-label="全年节律位置">
                <div className="season" data-season="0"><strong>春生</strong><div className="season-dot" /><span>萌发</span></div>
                <div className="season done" data-season="1"><strong>夏长</strong><div className="season-dot" /><span>积累</span></div>
                <div className="season current" data-season="2"><strong>秋收</strong><div className="season-dot" /><span>提炼</span></div>
                <div className="season" data-season="3"><strong>冬藏</strong><div className="season-dot" /><span>内省</span></div>
                <div className="season" data-season="4"><strong>来春</strong><div className="season-dot" /><span>准备</span></div>
              </div>
            </section>

            <section className="paper-card fact-card" aria-label="当日干支信息">
              <dl className="fact-grid">
                <div className="fact"><dt>日干支</dt><dd data-fact-day>{selectedDay.todayStem}{selectedDay.todayBranch}<small>{selectedDay.todayStem}{GAN_ELEMENT[selectedDay.todayStem]} · {selectedDay.todayBranch}{ZHI_ELEMENT[selectedDay.todayBranch]}</small></dd></div>
                <div className="fact"><dt>月令</dt><dd data-fact-month>{selectedDay.monthQi}<small>月柱 {selectedDay.monthPillar}</small></dd></div>
                <div className="fact"><dt>节气位置</dt><dd data-fact-term>{selectedDay.termPrev}后 {selectedDay.termDaysInto} 天<small>距{selectedDay.termNext} {selectedDay.termDaysLeft} 天</small></dd></div>
                <div className="fact"><dt>与日主的关系</dt><dd data-fact-relation>{selectedDay.relationGod}<small>日干{selectedDay.todayStem}{GAN_ELEMENT[selectedDay.todayStem]}{relWord}日主{selectedDay.dayMasterFull}</small></dd></div>
              </dl>
              {/* 措辞诚实化：日柱为确定性推算，节气为近似值，整体定位「示意推演」而非「实算」 */}
              <p className="fact-note">以上四项由页面按所选日期示意推演：日柱按六十甲子日序推算，节气位置按平均交节日近似；你的日主取自命盘「林遥 · 1994-08-17 08:00 杭州」的日柱天干（乙木）。</p>
            </section>

            <section className="paper-card insight-card">
              <div className="insight-row">
                <span className="round-icon"><Icon name="leaf" size={24} /></span>
                <div>
                  <h3>适合关注</h3>
                  <p data-focus-text>{selectedDay.focusText}</p>
                </div>
              </div>
              <div className="insight-row blind">
                <span className="round-icon"><Icon name="alert" size={24} /></span>
                <div>
                  <h3>要留意的消耗</h3>
                  <p data-cost-text>{selectedDay.costText}</p>
                </div>
              </div>
              <div className="insight-row">
                <span className="round-icon"><Icon name="palette" size={24} /></span>
                <div>
                  <h3>今日开运参考</h3>
                  <p>幸运色：{selectedDay.luckyColor} · 幸运数字：{selectedDay.luckyNumber}</p>
                </div>
              </div>
            </section>

            <section className="paper-card rhythm-card">
              <span className="round-icon"><Icon name="sun" size={24} /></span>
              <div>
                <h3>季节节律</h3>
                <p data-rhythm-text>{selectedDay.rhythmText}</p>
              </div>
              {/* 宽度与两端文案随所选日期动态变化，不再是恒定假值 */}
              <div className="rhythm-meter">
                <div className="rhythm-track"><div className="rhythm-fill" data-rhythm-fill style={{ width: `${rhythmPct}%` }} /></div>
                <div className="rhythm-scale">
                  <span data-rhythm-from>{selectedDay.termPrev}</span>
                  <span data-rhythm-mid>当前节气进度 {rhythmPct}%</span>
                  <span data-rhythm-to>{selectedDay.termNext}</span>
                </div>
              </div>
            </section>
          </div>

          <aside className="daily-side" aria-label="今日行动与反馈">
            {/* 坚持记录（信息减负归组）：原「今天的一步」打卡 + 原「打卡记录」两卡合一。
                打卡交互零回退——仍按日期记录（doneMap）、完成态徽章与 aria 全保留 */}
            <section className="paper-card streak-card" aria-labelledby="keep-title">
              <h3 id="keep-title">坚持记录</h3>
              <p className="keep-lead">今天的一步：从一个具体的小行动开始，做完就算。</p>
              <button className="action-check" type="button" role="checkbox" aria-checked={actionDone} data-action-check key={selected} onClick={() => setDoneMap((m) => ({ ...m, [selected]: !m[selected] }))}>
                <span className="checkbox"><Icon name="check" size={12} /></span>
                <span className="ac-text" data-action-text>{selectedDay.actionText}</span>
              </button>
              {/* 完成态按律五呈「浅底深字」徽章（公共类 status-badge，components.css）；
                  未完成时不渲染徽章类，仅保留占位防止卡片高度跳动 */}
              <p className={`action-status${actionDone ? ' status-badge' : ''}`} role="status" aria-live="polite" data-action-status>
                {actionDone ? '已打卡，今天这一步完成了' : ''}
              </p>
              <div className="streak-figures">
                {/* 打卡统计为大数字（律二）：tabular-nums 等宽；术语统一「连续记录」（UI 规范 §5） */}
                <div><strong className="num" data-streak-days>31</strong><span>连续记录天数</span></div>
                <div><strong className="num" data-month-days>26</strong><span>本月记录天数</span></div>
              </div>
              {/* 热力图弱化（律三死信息）：原 91 格近 13 周缩为近 30 天小热力条，
                  纯示意图片语义不变——容器一条汇总描述，内部格子不逐个播报 */}
              <div className="heatmap is-month" role="img" aria-label="近 30 天打卡热力示意：整体中等偏活跃（原型演示数据）" data-heatmap>
                {Array.from({ length: 30 }).map((_, i) => {
                  const lvl = [0, 1, 2, 0, 3, 1, 2, 0, 1, 2, 3][i % 11]
                  const cls = ['heat-0', 'heat-1', 'heat-2', 'heat-3'][lvl]
                  return <button key={i} className={`heat-cell ${cls}`} tabIndex={-1} aria-hidden="true" disabled />
                })}
              </div>
              <div className="heat-foot">
                <span>近 30 天 · 示意</span>
                <span className="heat-scale"><span>少</span><i className="heat-0" /><i className="heat-1" /><i className="heat-2" /><i className="heat-3" /><span>多</span></span>
              </div>
            </section>

            <section className="paper-card reason-card">
              <span className="round-icon"><Icon name="document" size={24} /></span>
              <div><h3>这条判断的由来</h3></div>
              <div className="evidence-tags" data-evidence>
                {selectedDay.evidence.map((tag, i) => <span key={i}>{tag}</span>)}
              </div>
              {/* 律三：推导说明长文收进 FoldNote 默认折叠——依据标签常驻可扫，
                  展开才读细节（信息可达，不常驻占屏） */}
              <div className="reason-fold">
                <FoldNote title="查看推导说明">
                  <p data-reason-text>{selectedDay.reasonText}</p>
                </FoldNote>
              </div>
            </section>

            <section className="paper-card feedback-card">
              <h3>这条指引对你有帮助吗？</h3>
              <div className="feedback-options" role="group" aria-label="指引反馈">
                <button type="button" data-feedback="helpful" aria-pressed={feedback.marked === 'helpful'} onClick={() => sendFeedback('helpful')}><Icon name="thumb-up" size={15} />有帮助</button>
                <button type="button" data-feedback="irrelevant" aria-pressed={feedback.marked === 'irrelevant'} onClick={() => sendFeedback('irrelevant')}><Icon name="minus-circle" size={15} />不相关</button>
              </div>
              <p className="feedback-status" role="status" aria-live="polite" data-feedback-status>{feedback.label}</p>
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
              <select data-journal-filter onChange={() => stubAction('月份筛选')}>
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
            <textarea id="journal-input" data-journal-input maxLength={300} placeholder="今天发生了什么，你当时怎么想的。写两句就够。" aria-describedby="journal-hint" value={draft} onChange={(e) => setDraft(e.target.value)} />
            <div className="composer-foot">
              {/* 文案弱化：原型不做持久化，如实告知 */}
              <span className="composer-hint" id="journal-hint"><span className="num" data-journal-count>{draft.length}</span> / 300 字 · 原型演示，暂不保存</span>
              <span className="composer-actions"><button className="journal-save" type="button" data-journal-save disabled={draft.trim().length === 0} onClick={handleSave}>保存记录</button></span>
            </div>
            <p className="journal-live" role="status" aria-live="polite" data-journal-live />
          </div>

          <ul className="journal-list" data-journal-list>
            <li className="journal-item is-today">
              <span className="ji-date"><b>07月26日</b><em>辛丑日</em></span>
              <p className="ji-text">今天把上个月开起来一个小项目收了尾，写完了总结，发出去之后心里踏实了。下午的会议没有发言，听别人讲。</p>
              <span className="ji-tools">
                <button aria-label="编辑" onClick={() => stubAction('编辑')}><Icon name="edit" size={16} /></button>
                <button aria-label="删除" onClick={() => stubAction('删除')}><Icon name="close" size={16} /></button>
              </span>
            </li>
            <li className="journal-item">
              <span className="ji-date"><b>07月25日</b><em>庚子日</em></span>
              <p className="ji-text">早晨按昨天的清单把房间收拾了。把"想读的书"挪到了床头，今天翻了几页。</p>
              <span className="ji-tools"><button aria-label="编辑" onClick={() => stubAction('编辑')}><Icon name="edit" size={16} /></button><button aria-label="删除" onClick={() => stubAction('删除')}><Icon name="close" size={16} /></button></span>
            </li>
            <li className="journal-item">
              <span className="ji-date"><b>07月24日</b><em>己亥日</em></span>
              <p className="ji-text">上午和团队对了一遍下半年要做的事，发现三件可以并行。两件砍掉。</p>
              <span className="ji-tools"><button aria-label="编辑" onClick={() => stubAction('编辑')}><Icon name="edit" size={16} /></button><button aria-label="删除" onClick={() => stubAction('删除')}><Icon name="close" size={16} /></button></span>
            </li>
            <li className="journal-item">
              <span className="ji-date"><b>07月23日</b><em>戊戌日</em></span>
              <p className="ji-text">今天没怎么推进新东西，把昨天没想清楚的几个点重新画了一遍。</p>
              <span className="ji-tools"><button aria-label="编辑" onClick={() => stubAction('编辑')}><Icon name="edit" size={16} /></button><button aria-label="删除" onClick={() => stubAction('删除')}><Icon name="close" size={16} /></button></span>
            </li>
          </ul>
          <button className="journal-more" type="button" data-journal-more onClick={() => stubAction('展开更早的记录')}>展开更早的记录</button>
        </section>

        {/* AI 增强版 · 会员专享（信息减负：功能归属归位）——原嵌在「我的记录」面板内部，
            现移出为内容区与记录区之间的独立卡；解锁交互保持 UnlockGuideModal 模式不变 */}
        {dailyAI.locked && (
          <section className="method-note" aria-labelledby="ai-enhance-title">
            <h3 id="ai-enhance-title">AI 增强版 · 会员专享</h3>
            <p>{dailyAI.preview}</p>
            <p>{dailyAI.highlights.join(' · ')}</p>
            <p style={{ color: 'var(--gold-text)', fontWeight: 700 }}>{dailyAI.action}</p>
            <Button variant="locked" size="sm" className="mt-2" onClick={() => setUnlockOpen(true)}>
              {dailyAI.cta}
            </Button>
          </section>
        )}

        {/* 分析边界（律一/律三）：两段口径说明收进 FoldNote 默认折叠，展开可达；
            页内标准免责句已删（律一：全局页脚 UserLayout 唯一保留处） */}
        <FoldNote title="分析边界" className="mt-6">
          <p>每日指引依据的是当日日干与你日主之间的十神关系，以及当月月令与节气位置。它描述的是「今天的外部气候适合什么样的用力方式」，不是对具体结果的预测。</p>
          <p>同一个十神关系在不同人身上表现不同，还要结合你当前的大运、工作强度与身体状态。指引只提供一个起点，最终的判断权在你手里。</p>
        </FoldNote>
      </div>

      {/* 解锁引导弹窗（useOverlay 桥接 Esc / 外部点击 / 焦点陷阱） */}
      <UnlockGuideModal
        open={unlockOpen}
        onClose={() => setUnlockOpen(false)}
        featureName="AI 增强版每日指引（会员）"
        benefit="基于当日干支与大运走势，结合你的状态生成定制指引"
      />
    </main>
  )
}
