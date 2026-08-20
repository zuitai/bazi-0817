// ============================================================
// 文件作用：AI 追问对话页（1:1 复刻旧项目 ai-chat.html 的结构与类名）
// 使用方：  路由 /chart/:id/chat
// 对外暴露：<ChartChat>
// 纪律：    ai-shell / report-nav / conversation / message-stream / user-row / assistant-row / answer-card / answer-section（4 段式：结论/判断/现实条件/可执行）/ composer / context-panel / focus-item / quota-card 全部 1:1 复刻
// ============================================================

import { useState } from 'react'
import { Link } from 'react-router-dom'

const sessions = [
  { id: 's1', title: '乙木在申月是不是特别累', time: '今天 21:14', active: true, unread: 1 },
  { id: 's2', title: '和周砚沟通总在同一个点上卡住', time: '昨天 22:08' },
  { id: 's3', title: '庚金正官怎么落到具体事上', time: '07-23 21:58' },
  { id: 's4', title: '今年适合换工作吗', time: '07-22 09:41' },
  { id: 's5', title: '陈叙的辛金和我的乙木怎么配合', time: '07-20 13:22' },
  { id: 's6', title: '申月的金旺具体压在哪一步', time: '07-19 22:36' },
  { id: 's7', title: '母亲的健康提示该从哪一项先做', time: '07-17 22:05' },
  { id: 's8', title: '这一步大运里最该攒的是什么', time: '07-15 12:08' },
]

const messages = [
  {
    role: 'user',
    text: '先想清楚才敢动，这是我的结构决定的，还是我自己的问题？',
  },
  {
    role: 'assistant',
    sections: [
      {
        kind: 'conclusion',
        title: '简明结论',
        text: '这是结构倾向，不是性格缺陷：你盘里印星比输出通道重得多，所以「先想清楚」本来就是最省力的路径。',
      },
      {
        kind: 'reasons',
        title: '为什么这样判断',
        items: [
          '月干壬水、日支亥水都是正印，月令申金中又藏壬水，印星三处见根。印主吸收与消化，遇事先要一个能自我解释的框架。',
          '乙木的输出通道是丙丁火（伤官与食神），你四柱天干无丙丁，地支只剩戌中丁火余气，火占比约 1.6%，「先做再说」的通道确实窄。',
          '时干庚金与月令申金是两处正官，官星要求「说得出理由」，进一步把先论证后行动固定成了习惯。',
        ],
      },
      {
        kind: 'reality',
        title: '需要结合的现实条件',
        items: [
          '在需要长线积累、要对结果负责的工作里，这个倾向是优势；在需要快速试错、以量换质的场合，它会变成时间成本。',
          '前提是你的信息渠道正常。如果本来就拿不到足够信息，「想清楚」会退化成空转——这时问题在信息，不在你。',
          '如果你近期在完全陌生的领域，思考时间本来就该更长，不必归因到命盘。',
        ],
      },
      {
        kind: 'actions',
        title: '可执行建议',
        checks: [
          '给决策设信息上限：拿到 3 个独立信源就进入行动，不再补第 4 个。',
          '把「想清楚」落到纸上：一页写完假设、验证方式、放弃条件。写不满就是信息不足，而不是想不明白。',
          '每周挑一件小事用「先做 30 分钟再评估」处理，刻意练输出通道。',
        ],
        cite: { no: '01', label: '报告第 01 章　命盘结构总览' },
      },
    ],
  },
]

const suggestions = [
  '那我现在做的咨询工作，到底是印星帮我多想了一步，还是耽误了交付？',
  '火占比只有 1.6%，是不是要主动补火？',
  '今年适合换工作吗？',
  '庚金正官这么重，做自由职业合适吗？',
  '我想试试自己写东西，火的输出通道要怎么练？',
  '和父母沟通总是很累，是官印的问题吗？',
]

export function ChartChat() {
  const [text, setText] = useState('')

  return (
    <div className="ai-shell desktop-shell">
      <aside className="report-nav" id="ai-report-panel" aria-label="会话与报告导航">
        <button className="mobile-panel-close" type="button" aria-label="关闭会话与报告导航"><span aria-hidden="true">×</span></button>
        <Link className="back-link" to="/chart/demo/report"><span aria-hidden="true">‹</span>返回报告</Link>

        <section className="report-card">
          <h2>林遥 · 完整报告</h2>
          <p>10 章全部解锁 · 更新于 2026-07-24</p>
          <div className="export-row" id="export-actions">
            <button className="btn btn-small" id="export-pdf" type="button" aria-describedby="export-status"><span aria-hidden="true">⬇</span>导出 PDF</button>
          </div>
          <p className="export-status" id="export-status" role="status" aria-live="polite">上次导出：2026-07-24 10:12 · 林遥-完整报告-20260724.pdf</p>
        </section>

        <div className="mini-heading">会话 <span id="session-count">9 个会话</span></div>
        <button className="new-session" id="new-session" type="button"><span aria-hidden="true">＋</span>新建会话</button>
        <label className="sr-only" htmlFor="session-search">搜索会话标题</label>
        <input className="session-search" id="session-search" type="search" placeholder="搜索会话标题" autoComplete="off" />
        <div className="session-list" id="session-list">
          {sessions.map((s) => (
            <div className={`session-item${s.active ? ' is-active' : ''}`} key={s.id}>
              <button className="session-open" type="button">
                <span className="session-title">{s.title}</span>
                <span className="session-time">{s.time}</span>
              </button>
              <div className="session-actions">
                <button className="session-act" type="button" aria-label="重命名">✎</button>
                <button className="session-act" type="button" aria-label="删除">×</button>
              </div>
            </div>
          ))}
        </div>
        <p className="session-empty" id="session-empty" hidden>没有匹配的会话，换个关键词试试。</p>

        <details className="chapter-jump">
          <summary>报告章节快捷跳转 <span>10 章</span></summary>
          <nav className="report-chapters" aria-label="报告章节">
            {[
              { no: '01', t: '命盘结构总览', i: '�' },
              { no: '02', t: '当前状态与节奏', i: '⏱' },
              { no: '03', t: '优势与天赋分析', i: '⛰' },
              { no: '04', t: '挑战与盲点提示', i: '🛡' },
              { no: '05', t: '事业与价值实现', i: '💼' },
              { no: '06', t: '关系与人际互动', i: '❤' },
              { no: '07', t: '财富与资源管理', i: '💳', current: true },
              { no: '08', t: '健康与精力管理', i: '⚖' },
              { no: '09', t: '未来趋势与机会', i: '📅' },
              { no: '10', t: '个性化行动清单', i: '✓' },
            ].map((c) => (
              <Link className={`report-chapter${c.current ? ' current' : ''}`} key={c.no} to={`/chart/demo/report#chapter-${c.no}`}>
                <span aria-hidden="true">{c.i}</span><span>第 {c.no} 章　{c.t}</span>
              </Link>
            ))}
          </nav>
        </details>
      </aside>

      <main className="conversation" id="main">
        <img className="decor-bamboo" src="/assets/bamboo.svg" alt="" />
        <div className="mobile-ai-tools" aria-label="AI 追问辅助工具">
          <button className="mobile-tool-button" type="button"><span aria-hidden="true">💬</span>会话与报告</button>
          <button className="mobile-tool-button" type="button"><span aria-hidden="true">📖</span>命盘与额度</button>
        </div>
        <header className="conversation-head">
          <h1>围绕报告继续追问</h1>
          <div className="head-meta">
            <span className="head-chip"><span aria-hidden="true">🌿</span><span id="head-chart">林遥 · 乙木日主 · 月令申金</span></span>
            <span className="head-chip"><span aria-hidden="true">💬</span><span data-quota-line>本月已用 12 / 20 次</span></span>
            <span className="head-chip"><span aria-hidden="true">📄</span>依据：完整报告 10 章</span>
          </div>
        </header>

        <section className="message-stream" id="message-stream" aria-label="对话记录" aria-live="polite" aria-busy="false">
          {messages.map((m, i) => m.role === 'user' ? (
            <div className="user-row" key={i}>
              <div className="user-bubble">{m.text}</div>
              <span className="user-avatar" aria-hidden="true">林</span>
            </div>
          ) : (
            m.sections && (
              <div className="assistant-row" key={i}>
                <span className="assistant-mark" aria-hidden="true">木</span>
                <article className="answer-card is-typing">
                  {m.sections.map((sec, idx) => {
                    if (sec.kind === 'conclusion') {
                      return (
                        <section className="answer-section" key={idx}>
                          <h2 className="answer-heading"><span className="answer-no" aria-hidden="true">1</span>{sec.title}</h2>
                          <p>{sec.text}</p>
                        </section>
                      )
                    }
                    if (sec.kind === 'reasons' || sec.kind === 'reality') {
                      return (
                        <section className="answer-section" key={idx}>
                          <h2 className="answer-heading"><span className="answer-no" aria-hidden="true">{idx + 1}</span>{sec.title}</h2>
                          <ul>
                            {sec.items?.map((it, j) => <li key={j}>{it}</li>)}
                          </ul>
                        </section>
                      )
                    }
                    if (sec.kind === 'actions') {
                      return (
                        <section className="answer-section" key={idx}>
                          <h2 className="answer-heading"><span className="answer-no" aria-hidden="true">4</span>{sec.title}</h2>
                          <div className="action-checks">
                            {sec.checks?.map((c, j) => (
                              <div className="action-check" key={j}><span /><span>{c}</span></div>
                            ))}
                          </div>
                          {sec.cite && (
                            <a className="citation" href={`/chart/demo/report#chapter-${sec.cite.no}`}>
                              <span aria-hidden="true">�</span>依据：{sec.cite.label}
                            </a>
                          )}
                        </section>
                      )
                    }
                    return null
                  })}
                  <div className="msg-actions">
                    <button className="msg-action" type="button"><span aria-hidden="true">📄</span>复制回答</button>
                    <button className="msg-action" type="button"><span aria-hidden="true">🔄</span>重新生成</button>
                    <button className="msg-action" type="button" aria-pressed="false"><span aria-hidden="true">👍</span>有帮助</button>
                    <button className="msg-action" type="button" aria-pressed="false"><span aria-hidden="true">👍</span>需改进</button>
                  </div>
                </article>
              </div>
            )
          ))}
        </section>
        <p className="sr-only" id="stream-status" role="status" aria-live="polite" />

        <details className="suggest-box" id="suggest-box">
          <summary>可以这样问 <span>6 条针对你命盘的追问</span></summary>
          <div className="suggest-grid" id="suggest-grid">
            {suggestions.map((s) => (
              <button className="suggest-card" key={s} type="button">{s}</button>
            ))}
          </div>
        </details>

        <form className="composer" id="chat-form" noValidate>
          <label className="sr-only" htmlFor="chat-message">继续追问</label>
          <textarea id="chat-message" name="message" placeholder="接着问，或补充现实情况以获得更具体的建议……" aria-describedby="composer-help chat-feedback" maxLength={1000} required value={text} onChange={(e) => setText(e.target.value)} />
          <p className="sr-only" id="composer-help">至少输入两个字。按 Ctrl 加 Enter 可发送，生成过程中按 Esc 可中断。</p>
          <p className="composer-feedback" id="chat-feedback" role="status" aria-live="polite" />
          <p className="attachment-status" id="attachment-status" role="status" aria-live="polite" hidden />
          <div className="composer-footer">
            <div className="composer-tools">
              <input id="attachment-input" type="file" aria-describedby="attachment-status" hidden />
              <button className="composer-tool" id="attachment-button" type="button"><span aria-hidden="true">📄</span>添加附件</button>
              <label className="privacy-inline" htmlFor="private-session-inline"><input id="private-session-inline" type="checkbox" role="switch" /><span aria-hidden="true">🔒</span>本轮不写入历史</label>
            </div>
            <div className="export-row">
              <button className="btn btn-small" id="stop-button" type="button" hidden><span aria-hidden="true">×</span>中断生成</button>
              <button className="btn btn-primary" id="send-button" type="submit"><span aria-hidden="true">›</span><span>发送</span></button>
            </div>
          </div>
        </form>
        <p className="quota" id="quota-line">本月已用 <strong>12</strong> / 20 次 · 2026-08-01 重置</p>

        <div data-site-footer />
      </main>

      <aside className="context-panel" id="ai-context-panel" aria-label="命盘、现实情况与额度">
        <button className="mobile-panel-close" type="button" aria-label="关闭命盘与额度面板"><span aria-hidden="true">×</span></button>
        <h2 className="context-title"><span aria-hidden="true">📖</span>本次回答参考的信息</h2>

        <section className="context-section">
          <h3>来源报告</h3>
          <div className="source-card">
            <span aria-hidden="true">📄</span>
            <div><strong>林遥 · 完整报告</strong><small>10 章 · 更新于 2026-07-24</small></div>
            <span aria-hidden="true">✓</span>
          </div>
        </section>

        <section className="context-section">
          <h3>最近一个问题</h3>
          <div className="question-card" id="latest-question">先想清楚才敢动，是结构还是习惯？</div>
        </section>

        <section className="context-section">
          <h3>命盘摘要</h3>
          <div className="mini-pillars" id="mini-pillars">
            <div className="mini-pillar"><span className="mini-label">年柱</span><span className="mini-pair"><span className="wood">甲</span><span className="earth">戌</span></span></div>
            <div className="mini-pillar"><span className="mini-label">月柱</span><span className="mini-pair"><span className="water">壬</span><span className="metal">申</span></span></div>
            <div className="mini-pillar active"><span className="mini-label">日柱</span><span className="mini-pair"><span className="wood">乙</span><span className="water">亥</span></span><span className="mini-day">日主</span></div>
            <div className="mini-pillar"><span className="mini-label">时柱</span><span className="mini-pair"><span className="metal">庚</span><span className="earth">辰</span></span></div>
          </div>
          <p className="element-line" id="element-line">乙木日主 · 印星三处见根 · 输出通道偏薄（火 1.6%） · 官印相生</p>
        </section>

        <section className="context-section">
          <h3>回答会用到的结构要点</h3>
          <div className="focus-list">
            <div className="focus-item">
              <span className="focus-icon"><span aria-hidden="true">💼</span></span>
              <div>官印相生<small>时干庚金与月令申金两处正官，月干壬水正印透出</small></div>
            </div>
            <div className="focus-item">
              <span className="focus-icon"><span aria-hidden="true">💳</span></span>
              <div>正财分居年时<small>年支戌与时支辰两土相冲，资源边界会反复重划</small></div>
            </div>
            <div className="focus-item">
              <span className="focus-icon"><span aria-hidden="true">🌿</span></span>
              <div>输出通道偏薄<small id="focus-fire">火占比最低，表达与自我呈现要靠刻意练习</small></div>
            </div>
          </div>
        </section>

        <section className="context-section">
          <h3>你补充的现实情况</h3>
          <div className="fact-list" id="fact-list">
            <div className="fact-chip"><span aria-hidden="true">�</span><span>在杭州做咨询 5 年</span><button className="remove-fact" aria-label="删除">×</button></div>
            <div className="fact-chip"><span aria-hidden="true">📄</span><span>计划 3 个月内开始面试</span><button className="remove-fact" aria-label="删除">×</button></div>
          </div>
          <button className="add-fact" id="add-fact-button" type="button" aria-expanded="false"><span aria-hidden="true">＋</span>添加现实情况</button>
          <div className="fact-editor" id="fact-editor" hidden>
            <label htmlFor="new-fact">新增一条</label>
            <input id="new-fact" type="text" maxLength={80} placeholder="例：计划三个月内开始面试" />
            <div className="fact-editor-actions">
              <button id="cancel-fact" type="button">取消</button>
              <button id="confirm-fact" type="button">添加</button>
            </div>
          </div>
        </section>

        <section className="context-section">
          <div className="privacy-row">
            <span className="privacy-label"><span aria-hidden="true">🔒</span>本轮不写入历史</span>
            <label className="privacy-switch">
              <input id="private-session-panel" type="checkbox" role="switch" aria-label="本轮不写入历史" aria-describedby="privacy-copy" />
              <span className="toggle" aria-hidden="true" />
            </label>
          </div>
          <p className="privacy-copy" id="privacy-copy">开启后，这一轮追问只在当前屏幕上呈现，不写入左侧会话历史，也不并入长期档案。命盘排算始终在你的浏览器本地完成。</p>
        </section>

        <section className="context-section">
          <h3>追问额度</h3>
          <div className="quota-card">
            <p>本月已用 <strong data-quota-used>12</strong> / 20 次，剩余 <strong data-quota-left>8</strong> 次</p>
            <p data-quota-note>本月 1 日重置 · 年度会员每月 20 次 · 累计追问 63 次</p>
            <Link to="/pricing">查看会员权益与加量包</Link>
          </div>
        </section>
      </aside>
    </div>
  )
}
