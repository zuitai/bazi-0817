// ============================================================
// 文件作用：AI 追问对话页（1:1 复刻旧项目 ai-chat.html 的结构与类名）
// 使用方：  路由 /chart/:id/chat
// 对外暴露：<ChartChat>
// 纪律：    ai-shell / report-nav / conversation / message-stream / user-row / assistant-row /
//           answer-card / answer-section（4 段式：结论/判断/现实条件/可执行）/ composer /
//           context-panel / focus-item / quota-card 全部 1:1 复刻
// 批次 3b：对话发送/流式生成状态机、额度单一真源（mocks/chat.ts）、会话/事实/附件/复制交互、
//          乱码修复、无障碍（aria-busy/aria-live/焦点）
// 修复（评审打回）：① cancel 真正打断在途流式定时器（ref + 批次守卫 + 卸载清理）；② error/timeout
//          态「重新生成」重放原文重跑，不依赖已清空的 textarea。
// ============================================================

import { useEffect, useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent as ReactKeyboardEvent } from 'react'
import { Link } from 'react-router-dom'
import { chatMeta } from '../../mocks/chat'
import { toast } from '../../components/ui/Toast'
import { GeneratingSkeleton } from '../../components/ui/GeneratingSkeleton'

// ============ 验收 / 演示开关（批次 3b） ============
// 额度耗尽模拟：为验收「额度耗尽态」而设。默认 false（走正常剩余 18 次）
const SIMULATE_QUOTA_EXHAUST = false

// 额度一律从 chatMeta 单一真源推导，不散硬编码数字。
const quotaTotal = chatMeta.quotaTotal
const quotaRemaining = SIMULATE_QUOTA_EXHAUST ? 0 : chatMeta.quotaRemaining
const quotaUsed = quotaTotal - quotaRemaining
const quotaExhausted = quotaRemaining <= 0

// ============ 数据真源（页面主数据初始形态） ============

// 左侧会话列表（后续可被新建/删除/重命名修改，故放入组件 state）
interface SessionItem {
  id: string
  title: string
  time: string
  active?: boolean
  unread?: number
}

const initialSessions: SessionItem[] = [
  { id: 's1', title: '乙木在申月是不是特别累', time: '今天 21:14', active: true, unread: 1 },
  { id: 's2', title: '和周砚沟通总在同一个点上卡住', time: '昨天 22:08' },
  { id: 's3', title: '庚金正官怎么落到具体事上', time: '07-23 21:58' },
  { id: 's4', title: '今年适合换工作吗', time: '07-22 09:41' },
  { id: 's5', title: '陈叙的辛金和我的乙木怎么配合', time: '07-20 13:22' },
  { id: 's6', title: '申月的金旺具体压在哪一步', time: '07-19 22:36' },
  { id: 's7', title: '母亲的健康提示该从哪一项先做', time: '07-17 22:05' },
  { id: 's8', title: '这一步大运里最该攒的是什么', time: '07-15 12:08' },
]

type Message =
  | { role: 'user'; text: string }
  | { role: 'assistant'; text: string }
  | { role: 'assistant'; sections: Section[] }

interface Section {
  kind: 'conclusion' | 'reasons' | 'reality' | 'actions'
  title: string
  text?: string
  items?: string[]
  checks?: string[]
  cite?: { no: string; label: string }
}

const initialMessages: Message[] = [
  { role: 'user', text: '先想清楚才敢动，这是我的结构决定的，还是我自己的问题？' },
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
          '把「想清楚」落到纸上：一页写完假设、验证方式、放弃条件。写不满就是信息不足。',
          '每周挑一件小事用「先做 30 分钟再评估」处理，刻意练输出通道。',
        ],
        cite: { no: '01', label: '报告第 01 章　命盘结构总览' },
      },
    ],
  },
]

// 底部可点提问的建议
const suggestions = [
  '那我现在做的咨询工作，帮的是哪一部分，还是耽误了交付？',
  '火占比正好考虑补火吗？',
  '今年适合换工作吗？',
  '庚金正官这么重，做自由职业合适吗？',
  '我想自己写东西，火的输出通道要怎么练？',
  '和父母沟通总是很累，是官印相生的问题吗？',
]

// 报告章节跳转
const chapters = [
  { no: '01', t: '命盘结构总览', i: '🧭' },
  { no: '02', t: '当前状态与节奏', i: '⏱' },
  { no: '03', t: '优势与天赋分析', i: '⛰' },
  { no: '04', t: '挑战与盲点提示', i: '🛡' },
  { no: '05', t: '事业与价值实现', i: '💼' },
  { no: '06', t: '关系与人际互动', i: '❤' },
  { no: '07', t: '财富与资源管理', i: '💳', current: true },
  { no: '08', t: '健康与精力管理', i: '⚖' },
  { no: '09', t: '未来趋势与机会', i: '📅' },
  { no: '10', t: '个性化行动清单', i: '✓' },
]

// 生成中状态机
type GenStatus = 'idle' | 'thinking' | 'growing' | 'error' | 'timeout'

export function ChartChat() {
  const [inputText, setInputText] = useState('')
  const [messages, setMessages] = useState<Message[]>(initialMessages)
  const [status, setStatus] = useState<GenStatus>('idle')
  const [replyText, setReplyText] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const streamRef = useRef<HTMLDivElement>(null)

  // ---------- 会话 ----------
  const [sessionList, setSessionList] = useState<SessionItem[]>(initialSessions)
  const [sessionSearch, setSessionSearch] = useState('')
  const [activeId, setActiveId] = useState('s1')

  // ---------- 现实情况 / 附件 ----------
  const [facts, setFacts] = useState<string[]>(['在杭州做咨询 5 年', '计划 3 个月内开始面试'])
  const [factEditorOpen, setFactEditorOpen] = useState(false)
  const [newFactValue, setNewFactValue] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  // ---------- 复制 / 反馈 ----------
  const [feedback, setFeedback] = useState<{ helpful: boolean; improve: boolean }>({ helpful: false, improve: false })

  // ---- 供 Esc / Ctrl+Enter 读取最新状态，避免闭包过期 ----
  const statusRef = useRef(status)
  useEffect(() => { statusRef.current = status })
  const sendRef = useRef<() => void>(() => {})
  const inputRef = useRef<HTMLTextAreaElement>(null)

  // ---- 流式生成的在途控制（评审打回修复①②） ----
  // streamTimerRef：保存当前在途的单个 setTimeout 句柄，供 cancel / 卸载清除，真正打断递归 step。
  // genIdRef：当前生成批次号。每次开始 / 取消 / 换会话都会 +1，令旧批次在途回调按守卫立即失效，
  //           防止「中断后旧 step 仍把答案追加」或「误追加进新会话」。
  // pendingTextRef：本次提交原文快照，供 error / timeout 态「重新生成」重放，不依赖已清空的输入框。
  const streamTimerRef = useRef<number | null>(null)
  const genIdRef = useRef(0)
  const pendingTextRef = useRef('')

  /** 清掉当前在途的流式定时器，并作废当批次（中断 / 新建 / 卸载时复用） */
  function clearInflight() {
    if (streamTimerRef.current !== null) {
      clearTimeout(streamTimerRef.current)
      streamTimerRef.current = null
    }
    genIdRef.current += 1 // 批次号 +1 = 作废所有由旧批次排队的回调
  }
  /** 记录单次被调度的定时器句柄（先清旧句柄，保证 ref 只持最新一个） */
  function scheduleOnce(fn: () => void, ms: number) {
    if (streamTimerRef.current !== null) clearTimeout(streamTimerRef.current)
    streamTimerRef.current = window.setTimeout(() => { streamTimerRef.current = null; fn() }, ms)
  }
  // 组件卸载时清掉在途定时器，消除「卸载后 setState」告警
  useEffect(() => () => clearInflight(), [])

  // ---- 搜索过滤后的会话 ----
  const keyword = sessionSearch.trim()
  const visibleSessions = keyword
    ? sessionList.filter((s) => s.title.toLowerCase().includes(keyword.toLowerCase()))
    : sessionList

  // ============ 发送 / 流式生成状态机 ============
  /** 启动一链生成：thinking → 思考占位 → growing 分片流式 → 完成 / 失败（用户消息已入流） */
  function startGen() {
    const myId = genIdRef.current // 本次批次号快照，供 step 守卫
    setStatus('thinking')
    setErrorMsg('')
    setReplyText('')

    // 思考中占位约 700ms（入在途句柄）
    scheduleOnce(() => {
      if (genIdRef.current !== myId) return // 被取消 / 换会话则直接退出
      // 「偶尔失败」模拟：15% 概率进入失败态（供验证重试）
      if (Math.random() < 0.15) { setStatus('error'); setErrorMsg('生成出现波动，请点「重新生成」再试一次。'); return }
      setStatus('growing')
      const chunks = [
        '我理解你想要的是可直接落地已落地的判断，而不是分析铺陈。结合盘面与你的现实，这里更倾向于：印星见根给了你消化内化的能力，所以「先想清楚」恰好是舒适且省力的路径。',
        '行动建议：给决策设一个信息上限——拿到 3 个独立信源就进入行动；再把「想清楚」落到纸上，一页写清假设、验证方式、放弃条件。写不满就是信息不足，不是想不明白。',
        '补充：只当你处在全新、信息不全的领域，思考变长才合理，那不属于归因问题。需要我展开其中某一条，或做加量吗？',
      ]
      let i = 0
      const step = () => {
        if (genIdRef.current !== myId) return // 批次守卫：中断后不得再追加 / 改写状态
        if (i >= chunks.length) {
          setMessages((prev) => [...prev, { role: 'assistant', text: chunks.join('') }])
          setReplyText('')
          setStatus('idle')
          return
        }
        setReplyText(chunks.slice(0, i + 1).join(''))
        i += 1
        scheduleOnce(step, 550)
      }
      step()
    }, 700)
  }

  /** 提交用户输入：追加用户消息 → 进入生成链 */
  function send() {
    const value = inputText.trim()
    if (!value) return
    if (quotaExhausted) { toast.error('本月追问额度已用完，可升级或等待重置。'); return }
    if (statusRef.current === 'thinking' || statusRef.current === 'growing') return

    clearInflight() // 防御：作废任何残留旧链
    genIdRef.current += 1 // 重置批次
    pendingTextRef.current = value // 暂存原文，供失败 / 超时重试重放
    setMessages((prev) => [...prev, { role: 'user', text: value }])
    setInputText('')
    startGen()
  }

  /** error / timeout 态「重新生成」：重放原文本重新跑生成链，不依赖已清空的输入框 */
  function regenerate() {
    if (statusRef.current !== 'error' && statusRef.current !== 'timeout') return
    if (quotaExhausted) { toast.error('本月追问额度已用完，可升级或等待重置。'); return }
    const value = pendingTextRef.current
    if (!value.trim()) { toast.error('没有可重新生成的内容，请重新输入。'); return }

    clearInflight()
    genIdRef.current += 1
    // 用户消息已在消息流中（send 已 append），只重跑生成链，不重复追加用户消息
    startGen()
  }

  /** 中断当前生成（点「中断生成」或按 Esc） */
  function cancel() {
    if (statusRef.current !== 'thinking' && statusRef.current !== 'growing') return
    clearInflight() // 真正打断：清句柄 + 作废批次
    setStatus('idle')
    setReplyText('')
    setErrorMsg('')
    toast.info('已中断生成，可继续追问。')
  }

  // 键盘：Ctrl/Cmd+Enter 发送；Esc 中断
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); sendRef.current() }
      if (e.key === 'Escape' && (statusRef.current === 'thinking' || statusRef.current === 'growing')) cancel()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  sendRef.current = send // 每次渲染后让 ref 指向最新 send

  // 30s 超时保护
  useEffect(() => {
    if (status !== 'growing') return
    const t = window.setTimeout(() => {
      if (statusRef.current === 'growing') { setStatus('timeout'); toast.error('生成超过 30 秒，已自动停止，可重新生成。') }
    }, 30000)
    return () => clearTimeout(t)
  }, [status])

  // 新消息后滚动到最新
  useEffect(() => {
    streamRef.current?.scrollTo({ top: streamRef.current.scrollHeight })
  }, [messages, replyText, status])

  // ============ 会话操作 ============
  /** 新建会话：作废在途流式，清空消息流 */
  function newSession() {
    clearInflight() // 切断旧会话在途生成，避免旧 step 追加到新会话
    setStatus('idle')
    setReplyText('')
    setMessages([])
    const id = `s${Date.now()}`
    setSessionList((prev) => [{ id, title: '新会话', time: '现在', active: true }, ...prev.map((s) => ({ ...s, active: false }))])
    setActiveId(id)
    toast.success('已新建会话，可以开始追问了')
  }
  function openSession(id: string) {
    const it = sessionList.find((s) => s.id === id)
    setActiveId(id)
    setSessionList((prev) => prev.map((s) => ({ ...s, active: s.id === id })))
    if (it) toast.info(`已打开会话「${it.title}」`)
  }
  function deleteSession(id: string) {
    if (!window.confirm('确认删除这个会话吗？')) return
    setSessionList((prev) => prev.filter((s) => s.id !== id))
    if (activeId === id) setActiveId('s1')
  }
  function renameSession(id: string, currentTitle: string) {
    const next = window.prompt('给会话起个新名字：', currentTitle)
    if (next && next.trim()) {
      setSessionList((prev) => prev.map((s) => (s.id === id ? { ...s, title: next.trim() } : s)))
    }
  }

  // ============ 消息反馈 / 剪贴板 ============
  function copyLatest() {
    const last = messages[messages.length - 1]
    const text = last && 'text' in last ? last.text : (last && 'sections' in last ? last.sections.map((s) => s.text ?? s.items?.join('\n') ?? '').join('\n') : '')
    if (!text) { toast.error('暂无可复制的内容'); return }
    navigator.clipboard?.writeText(text).then(() => toast.success('回答已复制到剪贴板')).catch(() => toast.error('复制失败，请手动选择'))
  }
  function toggleFeedback(kind: 'helpful' | 'improve') {
    setFeedback((prev) => (kind === 'helpful' ? { helpful: !prev.helpful, improve: false } : { helpful: false, improve: !prev.improve }))
  }

  // ============ 事实 / 附件 ============
  function addFact() {
    const v = newFactValue.trim()
    if (v) setFacts((prev) => [...prev, v])
    setNewFactValue('')
    setFactEditorOpen(false)
  }
  function removeFact(index: number) {
    setFacts((prev) => prev.filter((_, j) => j !== index))
  }

  // ============ 渲染 ============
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
          <p className="export-status" id="export-status" role="status" aria-live="polite">上次导出：2026-07-24 10:12</p>
        </section>

        <div className="mini-heading">会话 <span id="session-count">{sessionList.length} 个会话</span></div>
        <button className="new-session" id="new-session" type="button" onClick={newSession}><span aria-hidden="true">＋</span>新建会话</button>
        <label className="sr-only" htmlFor="session-search">搜索会话标题</label>
        <input className="session-search" id="session-search" type="search" placeholder="搜索会话标题" autoComplete="off" value={sessionSearch} onChange={(e) => setSessionSearch(e.target.value)} />
        <div className="session-list" id="session-list">
          {visibleSessions.map((s) => (
            <div className={`session-item${s.id === activeId ? ' is-active' : ''}`} key={s.id}>
              <button className="session-open" type="button" onClick={() => openSession(s.id)}>
                <span className="session-title">{s.title}</span>
                <span className="session-time">{s.time}</span>
              </button>
              <div className="session-actions">
                <button className="session-act" type="button" aria-label="重命名" onClick={() => renameSession(s.id, s.title)}>✎</button>
                <button className="session-act" type="button" aria-label="删除" onClick={() => deleteSession(s.id)}>×</button>
              </div>
            </div>
          ))}
        </div>
        <p className="session-empty" id="session-empty" hidden={visibleSessions.length > 0}>没有匹配的会话，换个关键词试试。</p>

        <details className="chapter-jump">
          <summary>报告章节快捷跳转 <span>{chapters.length} 章</span></summary>
          <nav className="report-chapters" aria-label="报告章节">
            {chapters.map((c) => (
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
            <span className="head-chip"><span aria-hidden="true">💬</span><span data-quota-line>本月已用 {quotaUsed} / {quotaTotal} 次</span></span>
            <span className="head-chip"><span aria-hidden="true">📄</span>依据：完整报告 10 章</span>
          </div>
        </header>

        <section className="message-stream" id="message-stream" ref={streamRef} aria-label="对话记录" aria-live="polite" aria-busy={status === 'thinking' || status === 'growing'}>
          {messages.map((m, i) => m.role === 'user' ? (
            <div className="user-row" key={i}>
              <div className="user-bubble">{m.text}</div>
              <span className="user-avatar" aria-hidden="true">林</span>
            </div>
          ) : (
            <div className="assistant-row" key={i}>
              <span className="assistant-mark" aria-hidden="true">木</span>
              <article className="answer-card">
                {'sections' in m ? (
                  m.sections.map((sec, idx) => renderSection(sec, idx))
                ) : (
                  <p>{m.text}</p>
                )}
                {('sections' in m) && m.sections?.some((x) => x.kind === 'actions') && (
                  <div className="msg-actions">
                    <button className="msg-action" type="button" onClick={copyLatest}><span aria-hidden="true">📄</span>复制回答</button>
                    <button className="msg-action" type="button" aria-pressed={feedback.helpful} onClick={() => toggleFeedback('helpful')}><span aria-hidden="true">👍</span>有帮助</button>
                    <button className="msg-action" type="button" aria-pressed={feedback.improve} onClick={() => toggleFeedback('improve')}><span aria-hidden="true">✋</span>需改进</button>
                  </div>
                )}
              </article>
            </div>
          ))}
          {/* 生成中：思考态轻气泡 / 生成态 GeneratingSkeleton */}
          {(status === 'thinking' || status === 'growing') && (
            <div className="assistant-row" key="gen">
              <span className="assistant-mark" aria-hidden="true">木</span>
              <article className="answer-card">
                {status === 'thinking' ? (
                  <p className="text-2xs text-ink-secondary">{chatMeta.streamingHint}</p>
                ) : (
                  <GeneratingSkeleton variant="chat" cancellable onCancel={cancel} />
                )}
              </article>
            </div>
          )}
          {/* 失败 / 超时：提供「重新生成」，超时另给「取消」 */}
          {(status === 'error' || status === 'timeout') && (
            <div className="assistant-row" key="err">
              <span className="assistant-mark" aria-hidden="true">木</span>
              <article className="answer-card">
                <p className="text-red" role="alert">{status === 'timeout' ? '生成超过 30 秒，已自动停止。' : errorMsg || '生成出错，请重试。'}</p>
                <div className="msg-actions">
                  <button className="msg-action" type="button" onClick={regenerate}><span aria-hidden="true">🔄</span>重新生成</button>
                  {status === 'timeout' && <button className="msg-action" type="button" onClick={cancel}><span aria-hidden="true">✕</span>取消</button>}
                </div>
              </article>
            </div>
          )}
        </section>
        <p className="sr-only" id="stream-status" role="status" aria-live="polite" />

        <details className="suggest-box" id="suggest-box">
          <summary>可以这样问 <span>{suggestions.length} 条针对你命盘的追问</span></summary>
          <div className="suggest-grid" id="suggest-grid">
            {suggestions.map((s, idx) => (
              <button className="suggest-card" type="button" key={idx} onClick={() => { setInputText(s); inputRef.current?.focus() }}>{s}</button>
            ))}
          </div>
        </details>

        <form className="composer" id="chat-form" noValidate onSubmit={(e: FormEvent<HTMLFormElement>) => { e.preventDefault(); send() }}>
          <label className="sr-only" htmlFor="chat-message">继续追问</label>
          <textarea id="chat-message" ref={inputRef} name="message" placeholder="接着问，或补充现实情况以获得更具体的建议……" aria-describedby="composer-help chat-feedback" maxLength={1000} required value={inputText} disabled={status === 'thinking' || status === 'growing'} onChange={(e) => setInputText(e.target.value)} />
          <p className="sr-only" id="composer-help">按 Ctrl / Cmd ＋ Enter 发送，生成过程中按 Esc 可中断。</p>
          <p className="composer-feedback" id="chat-feedback" role="status" aria-live="polite">{quotaExhausted ? '本月追问额度已用完，可在右侧或 /pricing 升级。' : ''}</p>
          <p className="attachment-status" id="attachment-status" role="status" aria-live="polite" hidden />
          <div className="composer-footer">
            <div className="composer-tools">
              <input id="attachment-input" ref={fileInputRef} type="file" hidden onChange={(e) => { if (e.target.files?.[0]) toast.info(`已选择文件：${e.target.files[0].name}`); e.target.value = '' }} />
              <button className="composer-tool" id="attachment-button" type="button" onClick={() => fileInputRef.current?.click()}><span aria-hidden="true">📄</span>添加附件</button>
            </div>
            <div className="export-row">
              {(status === 'thinking' || status === 'growing' || status === 'timeout') && (
                <button className="btn btn-small" id="stop-button" type="button" onClick={cancel}><span aria-hidden="true">×</span>中断生成</button>
              )}
              <button className="btn btn-primary" id="send-button" type="submit" disabled={quotaExhausted || status === 'thinking' || status === 'growing' || !inputText.trim()}><span aria-hidden="true">›</span><span>发送</span></button>
            </div>
          </div>
        </form>
        <p className="quota" id="quota-line">本月已用 <strong>{quotaUsed}</strong> / {quotaTotal} 次 · {chatMeta.resetText}{quotaExhausted ? ' · 已用完' : ''}</p>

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
          <div className="recent-question" id="latest-question">{messages.find((m) => m.role === 'user')?.text ?? '先想清楚才敢动，是结构还是习惯？'}</div>
        </section>

        <section className="context-section">
          <h3>命盘摘要</h3>
          <div className="mini-pillars" id="mini-pillars">
            <div className="mini-pillar"><span className="mini-label">年柱</span><span className="mini-pair"><span className="wood">甲</span><span className="earth">戌</span></span></div>
            <div className="mini-pillar"><span className="mini-label">月柱</span><span className="mini-pair"><span className="water">壬</span><span className="metal">申</span></span></div>
            <div className="mini-pillar active"><span className="mini-label">日柱</span><span className="mini-pair"><span className="wood">乙</span><span className="water">亥</span></span></div>
            <div className="mini-pillar"><span className="mini-label">时柱</span><span className="mini-pair"><span className="metal">庚</span><span className="earth">辰</span></span></div>
          </div>
        </section>

        <section className="context-section">
          <h3>回答会用到的结构要点</h3>
          <div className="focus-list">
            <div className="focus-item"><span className="focus-icon" aria-hidden="true">💼</span><div>官印相生<small>时干庚、月令申两处正官，月干壬正印透出</small></div></div>
            <div className="focus-item"><span className="focus-icon" aria-hidden="true">💳</span><div>正财分居年时<small>资源边界会反复重划</small></div></div>
            <div className="focus-item"><span className="focus-icon" aria-hidden="true">🌿</span><div>输出通道偏薄<small>表达与呈现要靠刻意练习</small></div></div>
          </div>
        </section>

        <section className="context-section">
          <h3>你补充的现实情况</h3>
          <div className="fact-list" id="fact-list">
            {facts.map((f, j) => (
              <div className="fact-chip" key={j}><span aria-hidden="true">📄</span><span>{f}</span><button className="remove-fact" aria-label="删除" onClick={() => removeFact(j)}>×</button></div>
            ))}
          </div>
          <button className="add-fact" id="add-fact-button" type="button" aria-expanded={factEditorOpen} onClick={() => setFactEditorOpen((v) => !v)}><span aria-hidden="true">＋</span>添加现实情况</button>
          {factEditorOpen && (
            <div className="fact-editor" id="fact-editor">
              <label htmlFor="new-fact">新增一条</label>
              <input id="new-fact" type="text" maxLength={80} placeholder="例：计划三个月内开始面试" value={newFactValue} onChange={(e) => setNewFactValue(e.target.value)} onKeyDown={(e: ReactKeyboardEvent<HTMLInputElement>) => { if (e.key === 'Enter') addFact() }} />
              <div className="fact-editor-actions">
                <button id="cancel-fact" type="button" onClick={() => { setFactEditorOpen(false); setNewFactValue('') }}>取消</button>
                <button id="confirm-fact" type="button" onClick={addFact} disabled={!newFactValue.trim()}>添加</button>
              </div>
            </div>
          )}
        </section>

        <section className="context-section">
          <div className="privacy-row">
            <span className="privacy-label"><span aria-hidden="true">🔒</span>本轮不写入历史</span>
          </div>
          <p className="privacy-copy" id="privacy-copy">开启后，这一轮追问只在当前屏幕上呈现，不写入左侧会话历史，也不并入长期档案。</p>
        </section>

        <section className="context-section">
          <h3>追问额度</h3>
          <div className="quota-card">
            <p>本月已用 <strong data-quota-used>{quotaUsed}</strong> / {quotaTotal} 次，剩余 <strong data-quota-left>{quotaRemaining}</strong> 次{quotaExhausted ? '（已用完）' : ''}</p>
            <p data-quota-note>{chatMeta.quotaNote}</p>
            {quotaExhausted ? <Link to="/pricing">本月额度已用完 · 升级会员或加量包 →</Link> : <Link to="/pricing">查看会员权益与加量包</Link>}
          </div>
        </section>
      </aside>
    </div>
  )
}

/** 渲染一个结构化回答分段 */
function renderSection(sec: Section, idx: number) {
  if (sec.kind === 'conclusion') {
    return (
      <section className="answer-section" key={idx}>
        <h2 className="answer-heading"><span className="answer-no" aria-hidden="true">{idx + 1}</span>{sec.title}</h2>
        <p>{sec.text}</p>
      </section>
    )
  }
  if (sec.kind === 'reasons' || sec.kind === 'reality') {
    return (
      <section className="answer-section" key={idx}>
        <h2 className="answer-heading"><span className="answer-no" aria-hidden="true">{idx + 1}</span>{sec.title}</h2>
        <ul>{sec.items?.map((it, j) => <li key={j}>{it}</li>)}</ul>
      </section>
    )
  }
  if (sec.kind === 'actions') {
    return (
      <section className="answer-section" key={idx}>
        <h2 className="answer-heading"><span className="answer-no" aria-hidden="true">4</span>{sec.title}</h2>
        <div className="action-checks">{sec.checks?.map((c, j) => <div className="action-check" key={j}><span /><span>{c}</span></div>)}</div>
        {sec.cite && (
          <a className="citation" href={`/chart/demo/report#chapter-${sec.cite.no}`}>
            <span aria-hidden="true">📚</span>依据：{sec.cite.label}
          </a>
        )}
      </section>
    )
  }
  return null
}