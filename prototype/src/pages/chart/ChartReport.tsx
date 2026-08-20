// ============================================================
// 文件作用：报告页（1:1 复刻旧项目 report.html 的结构、类名、装饰位）
// 使用方：  路由 /chart/:id/report
// 对外暴露：<ChartReport>
// 纪律：    reader-shell / chapter-sidebar / progress-track / chapter-nav / chapter-link / report-head / page-head / chapter-paper / block / evidence-chips / action-list / luck-section / luck-step / year-row / chapter-pager / evidence-sidebar / sidebar-title / evidence-card / evidence-glyph / notes-panel / note-item 全部 1:1 复刻
// ============================================================

import { Link } from 'react-router-dom'

const chapters = [
  { no: '01', name: '命盘结构总览', time: '2026-07-22 21:14', state: 'read' },
  { no: '02', name: '当前状态与节奏', time: '2026-07-22 22:48', state: 'read' },
  { no: '03', name: '优势与天赋分析', time: '2026-07-23 21:08', state: 'read' },
  { no: '04', name: '挑战与盲点提示', time: '2026-07-24 09:43', state: 'read' },
  { no: '05', name: '事业与价值实现', time: '2026-07-25 22:08', state: 'read' },
  { no: '06', name: '关系与人际互动', time: '2026-07-25 22:41', state: 'read' },
  { no: '07', name: '财富与资源管理', time: '2026-07-25 22:08', state: 'reading', current: true },
  { no: '08', name: '健康与精力管理', time: '', state: '' },
  { no: '09', name: '未来趋势与机会', time: '', state: '' },
  { no: '10', name: '个性化行动清单', time: '', state: '' },
]

const luckSteps = [
  { no: '1', gz: ['癸', '未'], range: '3–12 岁', year: '1997–2006', god: '正印' },
  { no: '2', gz: ['甲', '申'], range: '13–22 岁', year: '2007–2016', god: '比肩' },
  { no: '3', gz: ['乙', '酉'], range: '23–32 岁', year: '2017–2026', god: '劫财', now: true },
  { no: '4', gz: ['丙', '戌'], range: '33–42 岁', year: '2027–2036', god: '食神' },
  { no: '5', gz: ['丁', '亥'], range: '43–52 岁', year: '2037–2046', god: '伤官' },
  { no: '6', gz: ['戊', '子'], range: '53–62 岁', year: '2047–2056', god: '偏财' },
  { no: '7', gz: ['己', '丑'], range: '63–72 岁', year: '2057–2066', god: '正财' },
  { no: '8', gz: ['庚', '寅'], range: '73–82 岁', year: '2067–2076', god: '七杀' },
]

const notes = [
  { chapter: '第 03 章', date: '2026-07-23 21:14', quote: '你日主甲木的输出通道偏薄（丙丁火少），…', text: '「先做 30 分钟再评估」这条我打算今天就开始试。' },
  { chapter: '第 04 章', date: '2026-07-24 10:08', quote: '庚金正官当令时容易把「别人会怎么看」…', text: '把这句话抄在了便签上。' },
]

export function ChartReport() {
  return (
    <div className="reader-shell desktop-shell">
      <aside className="chapter-sidebar" aria-label="阅读进度与章节目录">
        <div className="reading-head">
          <span className="reading-label" data-progress-label>阅读进度</span>
          <span className="reading-percent" data-progress-percent>60%</span>
        </div>
        <span className="progress-track"><span data-progress-fill style={{ width: '60%' }} /></span>
        <p className="reading-count" data-progress-count>已读 6 / 10 章</p>

        <div className="toc-title">报告目录<small data-toc-summary>10 章 · 停在第 07 章</small></div>
        <nav className="chapter-nav" id="report-toc" aria-label="报告目录">
          {chapters.map((ch) => (
            <button
              key={ch.no}
              type="button"
              className={`chapter-link${ch.current ? ' is-current' : ''}${ch.state === 'read' ? ' is-read' : ''}`}
              data-current={ch.current ? 'true' : undefined}
            >
              <span className="chapter-no">{ch.no}</span>
              <span className="chapter-link-main">
                <span className="chapter-name">{ch.name}</span>
                <span className="chapter-time">{ch.time || '未读'}</span>
              </span>
              <em className="chapter-state" data-state={ch.state || 'unread'}>{ch.state === 'read' ? '已读' : ch.state === 'reading' ? '在读' : '未读'}</em>
            </button>
          ))}
        </nav>
        <button className="resume-btn" type="button" data-resume hidden>
          <span aria-hidden="true">‹</span><span data-resume-label>回到上次阅读位置</span>
        </button>
        <p className="toc-feedback" id="toc-feedback" role="status" aria-live="polite" />
        <Link className="back-report" to="/chart/new"><span aria-hidden="true">＋</span>为新的人创建命盘</Link>
      </aside>

      <main className="chapter-content">
        <img className="decor-mountains" src="/assets/mountains.svg" alt="" />

        <details className="mobile-reader-tools">
          <summary>章节目录 · 判断依据 · 我的笔记</summary>
          <div className="mobile-tools-body">
            <section className="mobile-tools-section" aria-labelledby="mobile-chapter-title">
              <h2 id="mobile-chapter-title">章节目录</h2>
              <ol className="mobile-chapter-list" data-mobile-chapters>
                {chapters.map((ch) => (
                  <li key={ch.no}>
                    <button aria-current={ch.current ? 'true' : undefined}>
                      <span className="chapter-index">{ch.no}</span>
                      <span>{ch.name}</span>
                      <span className="chapter-access">{ch.state === 'read' ? '已读' : ch.state === 'reading' ? '在读' : '未读'}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </details>

        <div className="person-switcher" data-person-switcher>
          <label className="person-select-label" htmlFor="person-select">当前阅读：</label>
          <div className="person-select">
            <button className="person-select-trigger" type="button" id="person-select" aria-haspopup="listbox" aria-expanded="false">
              <span className="person-select-current">
                <strong>林遥 · 完整报告</strong>
                <small>10 章 · 更新于 2026-07-24 · 累计阅读 4 份</small>
              </span>
              <span className="person-select-chevron" aria-hidden="true"><span>⌄</span></span>
            </button>
            <div className="person-select-panel" hidden>
              <div className="person-select-search">
                <input type="search" placeholder="搜索人物" />
              </div>
              <div className="person-select-list">
                <div className="person-group-label">我的命盘 <span>3</span></div>
                <button className="person-option is-active" aria-selected="true"><span className="person-option-main"><strong>林遥</strong><small>我的命盘 · 1994-08-17</small></span><span className="person-option-meta"><span className="person-option-latest">在读</span></span></button>
                <button className="person-option"><span className="person-option-main"><strong>陈慧兰</strong><small>母亲 · 1968-03-12</small></span><span className="person-option-meta"><span className="person-option-badge">已读完</span></span></button>
                <button className="person-option"><span className="person-option-main"><strong>周砚</strong><small>伴侣 · 1992-05-06</small></span></button>
                <div className="person-group-label">名人命盘 <span>12</span></div>
                <button className="person-option"><span className="person-option-main"><strong>苏轼</strong><small>文学家 · 1037-01-08</small></span></button>
              </div>
              <div className="person-select-foot">已选择的人物会自动保存阅读位置。</div>
            </div>
          </div>
        </div>

        <div className="report-head">
          <header className="page-head">
            <div className="page-head-main">
              <p className="person-mode" data-report-mode><span aria-hidden="true">📖</span>完整报告 · 10 章 · 会员已解锁</p>
              <h1 data-report-title>林遥 · 个人清晰度报告</h1>
              <div className="report-meta" data-report-meta>
                <div className="meta-chart">
                  <span><span className="meta-key">日主</span><b>乙木</b></span>
                  <span><span className="meta-key">月令</span><b>申金</b></span>
                  <span><span className="meta-key">当前大运</span><b>乙酉（23–32 岁）</b></span>
                  <span><span className="meta-key">流年</span><b>丙午</b></span>
                </div>
                <div className="meta-file">
                  <span>共 10 章 · 已读 6 章</span>
                  <span>更新于 <time>2026-07-24</time></span>
                  <span>本份报告累计阅读 2 次</span>
                </div>
              </div>
            </div>
            <div className="head-actions">
              <button className="btn btn-small" type="button" data-export-pdf><span aria-hidden="true">⬇</span>导出 PDF</button>
              <Link className="btn btn-small btn-quiet" to="/pricing"><span aria-hidden="true">🛡</span>会员权益</Link>
            </div>
          </header>
          <p className="person-hint" data-person-hint><span aria-hidden="true">💡</span>切换到周砚的命盘后，本报告的章节序号与依据会自动按对方的盘面重排；阅读位置不冲突。</p>
        </div>

        <section className="export-panel" data-export-panel hidden aria-live="polite" aria-label="PDF 导出进度" />

        <article className="chapter-paper" data-chapter-body>
          <div className="chapter-head">
            <h2 className="chapter-title"><small>07</small>财富与资源管理</h2>
            <div className="chapter-head-meta"><span>本章阅读 8 分钟</span> · <span>更新于 2026-07-24</span></div>
          </div>
          <p className="chapter-lead">「资源边界」是你这一份盘里最值得提前讲清楚的事。日主乙木印星成势，吸收快、输出慢；时干庚金正财透出，又让你对钱的来去很敏感。两件事叠在一起，决定了你不会乱花，但容易在「该不该花」上反复内耗。</p>

          <div className="section-anchors" role="navigation" aria-label="本节锚点">
            <a className="section-anchor" href="#verdict">结论</a>
            <a className="section-anchor" href="#basis">判断依据</a>
            <a className="section-anchor" href="#action">可以怎么做</a>
            <a className="section-anchor" href="#boundary">分析边界</a>
          </div>

          <section className="chapter-verdict" id="verdict">
            <p className="verdict-label"><span aria-hidden="true">✓</span>本章结论</p>
            <h3>现金流的节奏比总量更值得管。</h3>
            <p>你盘里金气旺且正财透出，对「资源从哪里来」非常敏感；一旦方向定下来，执行反而不是问题。难点不在赚多少，而在于你会不会在「要不要先垫一笔」这类决策上反复卡住——这类卡住不是性格问题，是你盘里的印比与正官同柱造成的。</p>
          </section>

          <section className="block" id="basis">
            <h3 className="block-title">判断依据 <span className="block-kicker">逐条对照命盘事实</span></h3>
            <ol className="evidence-chips">
              <li>月令申金：秋季金旺，主收敛与秩序。资源流向偏好稳定回报，不偏好高波动。</li>
              <li>时干庚金正财透出：对钱有「账要算清」的本能；正财比偏财更在意规则。</li>
              <li>日支午火食神：表达与输出通道偏薄，意味着你需要刻意练习把想法变成可交付物。</li>
              <li>月干壬水正印 + 日支午火：印克食伤的组合容易出现「想得清楚但说不出来」，对外报价、谈判时要提前把话术写下来。</li>
            </ol>
          </section>

          <section className="block" id="action">
            <h3 className="block-title">可以怎么做</h3>
            <div className="action-list">
              <article className="action-item">
                <span className="action-range">30 天</span>
                <div>
                  <strong>把「先垫不垫」这件事提前写进规则</strong>
                  <p>列出三类决策：① 直接垫；② 必须先签书面；③ 永远不垫。规则定下来之后，遇到这一类就不必现场犹豫。</p>
                </div>
              </article>
              <article className="action-item">
                <span className="action-range">60 天</span>
                <div>
                  <strong>给每条主要收入线配一份「输出节奏」表</strong>
                  <p>比如客户回款周期、自己交付节奏。盘里食神偏薄时，最容易出现「做完了不知道该怎么要钱」。</p>
                </div>
              </article>
              <article className="action-item">
                <span className="action-range">90 天</span>
                <div>
                  <strong>把对账这件事外包出去</strong>
                  <p>哪怕只是请人每周对一次账。印星重的人容易陷入反复检查，外部对账能让你把精力放回决策。</p>
                </div>
              </article>
            </div>
          </section>

          <section className="chapter-boundary" id="boundary">
            <strong><span aria-hidden="true">⚖</span>本章分析边界</strong>
            <p>本章结论来自命盘上的「时干庚金 + 月令申金 + 日支午火」组合，是对资源管理倾向的结构描述，不构成具体的财务建议。你的实际财务决策仍需结合现实现金流、税务与法律约束。</p>
          </section>

          <div className="chapter-tools">
            <button className="btn btn-read-done" type="button" data-done="true">✓ 已读本章</button>
            <button className="btn" type="button" data-act-note><span aria-hidden="true">📝</span>记笔记</button>
            <button className="btn" type="button" data-act-highlight><span aria-hidden="true">🖍</span>高亮本文</button>
            <Link className="btn" to="/chart/demo/chat?chapter=07"><span aria-hidden="true">💬</span>就这一章追问 AI</Link>
          </div>
        </article>

        <div className="selection-toolbar" data-selection-toolbar hidden>
          <button type="button" data-selection-highlight>高亮</button>
          <button type="button" data-selection-note>记笔记</button>
        </div>

        <form className="note-form" data-note-form hidden>
          <label htmlFor="note-text">写一条笔记</label>
          <p className="note-form-quote" data-note-quote hidden />
          <textarea id="note-text" data-note-text rows={3} placeholder="记下你想复核的判断、或它对应的现实事件" />
          <div className="note-form-actions">
            <button className="btn btn-primary btn-small" type="submit">保存笔记</button>
            <button className="btn btn-small" type="button" data-note-cancel>取消</button>
          </div>
          <p className="note-form-hint">笔记与高亮已保存到你的账户阅读记录，下次打开这一章会自动带出。</p>
        </form>

        <section className="luck-section" data-luck-timeline aria-labelledby="luck-title">
          <div className="luck-head">
            <h2 id="luck-title"><span aria-hidden="true">⏳</span>大运时间轴</h2>
            <span>当前在第 3 步（23–32 岁，乙酉），下步大运丙戌（33–42 岁）。</span>
          </div>
          <ol className="luck-grid">
            {luckSteps.map((s) => (
              <li className={`luck-step${s.now ? ' is-current' : ''}`} key={s.no}>
                <span className="luck-gz">
                  <span className={s.gz[0] === '甲' || s.gz[0] === '乙' ? 'wood' : s.gz[0] === '丙' || s.gz[0] === '丁' ? 'fire' : s.gz[0] === '戊' || s.gz[0] === '己' ? 'earth' : s.gz[0] === '庚' || s.gz[0] === '辛' ? 'metal' : 'water'}>{s.gz[0]}</span>
                  <span className={s.gz[1] === '寅' || s.gz[1] === '卯' ? 'wood' : s.gz[1] === '巳' || s.gz[1] === '午' ? 'fire' : s.gz[1] === '辰' || s.gz[1] === '戌' || s.gz[1] === '丑' || s.gz[1] === '未' ? 'earth' : s.gz[1] === '申' || s.gz[1] === '酉' ? 'metal' : 'water'}>{s.gz[1]}</span>
                </span>
                <span className="luck-age">{s.range}</span>
                <span className="luck-year">{s.year}</span>
                {s.now ? <span className="luck-now">现在</span> : null}
              </li>
            ))}
          </ol>
          <p className="luck-note">大运只列干支与时间区间；每一步是否有利要结合整张盘与现实条件判断，本章不评价。</p>
        </section>

        <nav className="chapter-pager" data-chapter-pager aria-label="章节翻页">
          <button className="pager-link" type="button">
            <small>← 上一章</small>
            <strong>第 06 章 · 关系与人际互动</strong>
          </button>
          <button className="pager-link is-next" type="button">
            <small>下一章 →</small>
            <strong>第 08 章 · 健康与精力管理</strong>
          </button>
        </nav>

        <section className="report-ai-cta" aria-labelledby="report-ai-title">
          <span className="icon" aria-hidden="true">💬</span>
          <div>
            <strong id="report-ai-title">围绕这一章继续追问</strong>
            <p data-ai-quota>本月追问已用 12 / 20 次，剩余 8 次，2026-08-01 重置。</p>
          </div>
          <Link className="btn btn-primary btn-small" to="/chart/demo/chat" data-ai-link>继续追问</Link>
        </section>

        <p className="save-note" data-save-note><span aria-hidden="true">🛡</span>所有命理内容仅供娱乐参考，不构成医疗、投资、法律或婚恋决策依据。</p>
      </main>

      <aside className="evidence-sidebar" aria-label="判断依据与我的笔记">
        <h2 className="sidebar-title"><span aria-hidden="true">📖</span>本章判断依据</h2>
        <div className="evidence-stack" data-evidence-stack>
          <article className="evidence-card">
            <header>
              <span className="evidence-glyph">庚</span>
              <h3>时干庚金正财透出</h3>
            </header>
            <p>正财主稳定回报与规则感，对「资源从哪里来」的判断比平均更敏感。判断依据：时干庚金为月令申金的本气。</p>
            <span className="evidence-tag">正财 · 时柱</span>
          </article>
          <article className="evidence-card">
            <header>
              <span className="evidence-glyph" data-glyph="index">07</span>
              <h3>月令申金 · 秋季金旺</h3>
            </header>
            <p>申月是秋季的第一个月，金气初旺；秋主收敛与秩序，资源流向偏好稳定而非高波动。</p>
            <span className="evidence-tag">月令 · 节气</span>
          </article>
          <article className="evidence-card">
            <header>
              <span className="evidence-glyph">火</span>
              <h3>食神偏薄 · 输出通道待补</h3>
            </header>
            <p>日支午火食神当令，但全局火占比偏低（1.6%），表达与交付需要刻意练习。</p>
            <span className="evidence-tag">五行 · 食神</span>
          </article>
        </div>

        <div data-boundary>
          <section className="uncertainty">
            <strong><span aria-hidden="true">⚖</span>分析边界</strong>
            <p>本章给出的「资源管理倾向」只是命盘结构描述，不构成具体财务建议；你的实际财务决策仍需结合现实现金流、税务与法律约束。</p>
          </section>
        </div>

        <section className="notes-panel" aria-labelledby="notes-title">
          <h2 className="sidebar-title" id="notes-title">
            <span aria-hidden="true">✎</span>我的笔记<span data-notes-count>2</span>
          </h2>
          <div data-notes-list>
            <ul className="notes-list">
              {notes.map((n, i) => (
                <li className="note-item" key={i}>
                  <div className="note-item-head">
                    <button className="note-chapter" type="button">{n.chapter}</button>
                    <button className="note-delete" type="button" aria-label="删除笔记">×</button>
                  </div>
                  <p className="note-quote">{n.quote}</p>
                  <p className="note-text">{n.text}</p>
                  <span className="note-date">{n.date}</span>
                </li>
              ))}
            </ul>
            <p className="notes-empty">还没有笔记，点击任意一段正文用「记笔记」按钮添加。</p>
          </div>
          <button className="btn btn-small" type="button" data-note-open style={{ width: '100%', marginTop: 'var(--space-3)' }}>
            <span aria-hidden="true">＋</span>添加笔记
          </button>
        </section>
      </aside>

      <div className="print-report" data-print-report aria-hidden="true" />
    </div>
  )
}
