// ============================================================
// 文件作用：每日指引页（1:1 复刻旧项目 daily.html 的结构、类名、装饰位）
// 使用方：  路由 /daily
// 对外暴露：<Daily>
// 纪律：    daily-main / greeting / streak-inline / datebar / day-chip / cal-panel / heat-0/1/2/3 / daily-hero / hero-sprout / season-line / fact-card / insight-card / action-card / reason-card / rhythm-card / feedback-card / streak-card / heatmap / journal-panel / composer / journal-list 全部 1:1 复刻
// ============================================================

import { useMemo, useState } from 'react'
import { dailyRule, dailyAI } from '../mocks/daily'

export function Daily() {
  const [selected, setSelected] = useState<string>(dailyRule.date)
  const today = dailyRule.date

  const dayChips = useMemo(() => {
    const arr: { iso: string; week: string; num: string; gz: string; isToday: boolean; noted: boolean }[] = []
    const base = new Date(today)
    for (let i = -3; i <= 7; i++) {
      const d = new Date(base)
      d.setDate(base.getDate() + i)
      const iso = d.toISOString().slice(0, 10)
      const week = ['日', '一', '二', '三', '四', '五', '六'][d.getDay()]
      const num = `${d.getMonth() + 1}月${d.getDate()}日`
      const gz = ['甲子', '乙丑', '丙寅', '丁卯', '戊辰', '己巳', '庚午', '辛未', '壬申', '癸酉', '甲戌', '乙亥'][d.getDate() % 12]
      arr.push({ iso, week, num, gz, isToday: iso === today, noted: iso === today || iso === '2026-07-25' })
    }
    return arr
  }, [today])

  const selectedDay = dailyRule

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
                <button className="datebar-nav" type="button" aria-label="前一天"><span aria-hidden="true">‹</span></button>
                <button className="date-button" type="button" aria-expanded="false" aria-haspopup="dialog" aria-controls="cal-panel">
                  <span aria-hidden="true">📅</span><span data-day-label>{selectedDay.date.slice(5, 7)}月{selectedDay.date.slice(8, 10)}日 · 今天</span>
                </button>
                <button className="datebar-nav" type="button" aria-label="后一天"><span aria-hidden="true">›</span></button>
              </div>
            </div>
            <span className="daily-label"><span aria-hidden="true">🌿</span>每日指引</span>
          </div>
        </section>

        <section className="paper-card datebar" aria-label="最近日期">
          <button className="datebar-nav" type="button" aria-label="更早一周"><span aria-hidden="true">‹</span></button>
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
          <button className="datebar-nav" type="button" aria-label="更晚一周"><span aria-hidden="true">›</span></button>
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
                  <p data-focus-text>整理与归纳，把零散的线索收拢成清晰脉络。</p>
                </div>
              </div>
              <div className="insight-row blind">
                <span className="round-icon"><span aria-hidden="true">⚠</span></span>
                <div>
                  <h3>要留意的消耗</h3>
                  <p data-cost-text>容易急于推进新计划，忽略收尾与校准。</p>
                </div>
              </div>
            </section>

            <section className="paper-card rhythm-card">
              <span className="round-icon"><span aria-hidden="true">☀</span></span>
              <div>
                <h3>季节节律</h3>
                <p data-rhythm-text>未月土燥金伏，木气退居休令，宜守成不宜扩张。</p>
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
                <button className="action-check" type="button" role="checkbox" aria-checked="false" data-action-check>
                  <span className="checkbox"><span aria-hidden="true">✓</span></span>
                  <span className="ac-text" data-action-text>整理一个正在推进的项目，写下下一步</span>
                </button>
                <p className="action-status" role="status" aria-live="polite" data-action-status />
              </div>
            </section>

            <section className="paper-card reason-card">
              <span className="round-icon"><span aria-hidden="true">📄</span></span>
              <div><h3>这条判断的由来</h3><p data-reason-text>辛丑日，日干辛金对乙木是七杀。</p></div>
              <div className="evidence-tags" data-evidence>
                <span>日干 · 辛</span>
                <span>日支 · 丑</span>
                <span>月令 · 未土</span>
                <span>日主 · 乙木</span>
              </div>
            </section>

            <section className="paper-card feedback-card">
              <h3>这条指引对你有帮助吗？</h3>
              <div className="feedback-options" role="group" aria-label="指引反馈">
                <button type="button" data-feedback="helpful" aria-pressed="false"><span aria-hidden="true">👍</span>有帮助</button>
                <button type="button" data-feedback="irrelevant" aria-pressed="false"><span aria-hidden="true">−</span>不相关</button>
              </div>
              <p className="feedback-status" role="status" aria-live="polite" data-feedback-status />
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
              <span data-composer-date>记在 {selectedDay.date.slice(5, 7)}月{selectedDay.date.slice(8, 10)}日 · {selectedDay.todayStem}{selectedDay.todayBranch}日</span>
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
              <p><a className="meta-state" href="/pricing">{dailyAI.cta} →</a></p>
            </div>
          )}

          <div className="method-note" style={{ marginTop: dailyAI.locked ? 12 : 0 }}>
            <h3>分析边界</h3>
            <p>每日指引依据的是当日日干与你日主之间的十神关系，以及当月月令与节气位置。它描述的是「今天的外部气候适合什么样的用力方式」，不是对具体结果的预测。</p>
            <p>同一个十神关系在不同人身上表现不同，还要结合你当前的大运、工作强度与身体状态。指引只提供一个起点，最终的判断权在你手里。</p>
          </div>
        </section>
      </div>
    </main>
  )
}
