// ============================================================
// 文件作用：AI 追问对话页
// 使用方：  路由 /chart/:id/chat
// 对外暴露：<ChartChat>
// 说明：    对话发送/流式生成状态机、额度单一真源（mocks/chat.ts）、会话/事实/附件/复制交互、
//           无障碍（aria-busy/aria-live/焦点）
// 布局重建（2026-08-22）：本页早期复刻旧项目 ai-chat.html 的类名（ai-shell/report-nav/
//           conversation/message-stream/composer 等），但其专属 CSS 未迁入原型，
//           且 composer/action-check/quota-card 与 legacy 页面样式同名冲突，
//           导致整页单列堆叠、宽度失控。现整体改为 Tailwind 工具类 + 令牌色实现：
//           桌面 ≥1024px 三栏（左会话 240px / 中消息流 max-w-reading 居中 / 右上下文 280px），
//           窄屏收合两侧栏；用户/AI 气泡以墨绿底白字 vs 米白底细描边区分。
//           仅作 JS 钩子的类名（session-search/fact-editor/session-rename-input）保留原名，
//           供全局 Esc 中断的 closest() 选择器使用（legacy 中无同名样式，不构成冲突）。
// ============================================================

import { useEffect, useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent as ReactKeyboardEvent } from 'react'
import { Link } from 'react-router-dom'
import { chatMeta } from '../../mocks/chat'
import { toast } from '../../components/ui/Toast'
import { ConfirmModal } from '../../components/ui/ConfirmModal'
import { Icon } from '../../components/ui/Icon'
import { LockIcon } from '../../components/ui/LockIcon'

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

// 未读红点真实化：活跃会话不带未读（原 s1 的 unread:1 与「当前会话」自相矛盾，已移除）；
// 未打开的会话可带未读数，打开后清除（见 openSession）
const initialSessions: SessionItem[] = [
  { id: 's1', title: '乙木在申月是不是特别累', time: '今天 21:14', active: true },
  { id: 's2', title: '和周砚沟通总在同一个点上卡住', time: '昨天 22:08', unread: 1 },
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

// 报告章节跳转（图标为纯装饰，已随全站 emoji 清除一并移除，仅保留章节序号与标题）
const chapters = [
  { no: '01', t: '命盘结构总览' },
  { no: '02', t: '当前状态与节奏' },
  { no: '03', t: '优势与天赋分析' },
  { no: '04', t: '挑战与盲点提示' },
  { no: '05', t: '事业与价值实现' },
  { no: '06', t: '关系与人际互动' },
  { no: '07', t: '财富与资源管理', current: true },
  { no: '08', t: '健康与精力管理' },
  { no: '09', t: '未来趋势与机会' },
  { no: '10', t: '个性化行动清单' },
]

// 生成中状态机
type GenStatus = 'idle' | 'thinking' | 'growing' | 'error' | 'timeout'

/** 把一条消息拍平为可复制/可展示的纯文本（sections 型按分段拼接） */
function messageText(m: Message): string {
  if ('text' in m) return m.text
  return m.sections.map((s) => s.text ?? s.items?.join('\n') ?? '').join('\n')
}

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
  // 删除确认弹窗目标（ConfirmModal 二次确认，替代 window.confirm）
  const [pendingDelete, setPendingDelete] = useState<SessionItem | null>(null)
  // 内联重命名（替代 window.prompt）：正在改名的会话 id + 输入值 + 防重复提交标记
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState('')
  const renameCommittedRef = useRef(false)

  // ---------- 现实情况 / 附件 ----------
  const [facts, setFacts] = useState<string[]>(['在杭州做咨询 5 年', '计划 3 个月内开始面试'])
  const [factEditorOpen, setFactEditorOpen] = useState(false)
  const [newFactValue, setNewFactValue] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  // 附件回显：选中后 composer 上方展示文件名（原型不实际上传），发送后清空
  const [attachmentName, setAttachmentName] = useState('')

  // ---------- 复制 / 反馈 ----------
  // 反馈按消息分片：key 为消息下标，value 为该条回答收到的反馈（原全局单份会让所有回答同时呈按下态）
  const [feedbackByMsg, setFeedbackByMsg] = useState<Record<number, 'helpful' | 'improve'>>({})

  // ---- 供全局 Esc 中断读取最新状态，避免闭包过期 ----
  const statusRef = useRef(status)
  useEffect(() => { statusRef.current = status })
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
        '我理解你想要的是可直接落地的判断，而不是分析铺陈。结合盘面与你的现实，这里更倾向于：印星见根给了你消化内化的能力，所以「先想清楚」恰好是舒适且省力的路径。',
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
    setAttachmentName('') // 附件为一次性上下文，随本轮发送后清空回显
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

  /** 中断当前生成（点「中断生成」/「取消」或按 Esc）——timeout 态同样放行，修复死按钮 */
  function cancel() {
    if (statusRef.current !== 'thinking' && statusRef.current !== 'growing' && statusRef.current !== 'timeout') return
    clearInflight() // 真正打断：清句柄 + 作废批次
    setStatus('idle')
    setReplyText('')
    setErrorMsg('')
    toast.info('已中断生成，可继续追问。')
  }

  // Esc 全局中断（收敛版）：仅在生成相关状态时生效，且焦点位于弹窗 / 会话搜索 /
  // 事实编辑器 / 重命名输入框内时不抢（这些组件的 Esc 语义优先）
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== 'Escape') return
      const target = e.target as HTMLElement | null
      if (target?.closest('[role="dialog"], .session-search, .fact-editor, .session-rename-input')) return
      if (statusRef.current === 'thinking' || statusRef.current === 'growing' || statusRef.current === 'timeout') cancel()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // 30s 超时保护
  useEffect(() => {
    if (status !== 'growing') return
    const t = window.setTimeout(() => {
      if (statusRef.current === 'growing') { setStatus('timeout'); toast.error('生成超过 30 秒，已自动停止，可重新生成。') }
    }, 30000)
    return () => clearTimeout(t)
  }, [status])

  // ---- 智能滚底：仅当用户本就停留在底部附近时才跟随新内容滚动；上翻阅读时不拽回 ----
  const stickBottomRef = useRef(true)
  useEffect(() => {
    const el = streamRef.current
    if (!el) return
    const onScroll = () => {
      stickBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => {
    if (stickBottomRef.current) streamRef.current?.scrollTo({ top: streamRef.current.scrollHeight })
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
  /** 打开会话：置活跃 + 清除该会话未读红点 */
  function openSession(id: string) {
    const it = sessionList.find((s) => s.id === id)
    setActiveId(id)
    setSessionList((prev) => prev.map((s) => ({ ...s, active: s.id === id, unread: s.id === id ? undefined : s.unread })))
    if (it) toast.info(`已打开会话「${it.title}」`)
  }
  /** 请求删除：弹 ConfirmModal 二次确认（替代 window.confirm） */
  function requestDeleteSession(id: string) {
    const it = sessionList.find((s) => s.id === id)
    if (it) setPendingDelete(it)
  }
  /** 确认删除：移除会话；若删的是活跃会话，activeId 校验指向剩余第一个会话（无则清空），消息流一并清空 */
  function confirmDeleteSession() {
    const target = pendingDelete
    setPendingDelete(null)
    if (!target) return
    const rest = sessionList.filter((s) => s.id !== target.id)
    setSessionList(rest)
    if (activeId === target.id) {
      clearInflight()
      setStatus('idle')
      setReplyText('')
      setMessages([])
      setActiveId(rest[0] ? rest[0].id : '')
    }
    toast.success(`已删除会话「${target.title}」`)
  }
  /** 进入内联重命名（替代 window.prompt）：该会话行变为输入框 */
  function startRename(id: string, currentTitle: string) {
    renameCommittedRef.current = false
    setRenamingId(id)
    setRenameValue(currentTitle)
  }
  /** 提交重命名（Enter 或失焦触发一次；renameCommittedRef 防止双触发） */
  function commitRename() {
    if (renameCommittedRef.current) return
    renameCommittedRef.current = true
    const id = renamingId
    const next = renameValue.trim()
    if (id && next) {
      setSessionList((prev) => prev.map((s) => (s.id === id ? { ...s, title: next } : s)))
      toast.success('会话已重命名')
    }
    setRenamingId(null)
    setRenameValue('')
  }
  /** 取消重命名（Esc） */
  function cancelRename() {
    renameCommittedRef.current = true
    setRenamingId(null)
    setRenameValue('')
  }

  // ============ 消息反馈 / 剪贴板 ============
  /** 复制指定下标的消息文本 */
  function copyMessage(index: number) {
    const m = messages[index]
    if (!m) { toast.error('暂无可复制的内容'); return }
    const text = messageText(m)
    if (!text) { toast.error('暂无可复制的内容'); return }
    navigator.clipboard?.writeText(text).then(() => toast.success('回答已复制到剪贴板')).catch(() => toast.error('复制失败，请手动选择'))
  }
  /** 切换某条回答的反馈（同一条内互斥：有帮助 / 需改进二选一，可再点取消） */
  function toggleFeedback(index: number, kind: 'helpful' | 'improve') {
    setFeedbackByMsg((prev) => {
      const current = prev[index]
      const next = { ...prev }
      if (current === kind) delete next[index]
      else next[index] = kind
      return next
    })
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

  // 右栏「最近一个问题」：取最新一条用户消息（原 find 永远命中第一条）
  const latestUserQuestion = [...messages].reverse().find((m) => m.role === 'user')?.text ?? '先想清楚才敢动，是结构还是习惯？'

  // ============ 渲染 ============
  // 布局骨架（Tailwind 重建）：≥1024px 三栏 grid；窄屏单列，左右栏收合。
  // 左栏宽取令牌 --workspace-left(240px)、右栏 --workspace-right(280px)，中栏 max-w-reading(760px) 居中。
  return (
    <div className="desktop-shell py-6 pb-16">
      <div className="grid gap-6 items-start lg:grid-cols-[240px_minmax(0,1fr)_280px]">
        {/* 左栏：会话与报告导航（<1024px 收合） */}
        <aside className="hidden lg:flex flex-col gap-4 lg:sticky lg:top-24 lg:max-h-[calc(100vh-120px)] lg:overflow-y-auto lg:pr-1" id="ai-report-panel" aria-label="会话与报告导航">
          <Link className="inline-flex items-center gap-1 text-2xs text-green font-bold hover:text-green-deep" to="/chart/demo/report">
            <Icon name="back" size={14} />返回报告
          </Link>

          <section className="paper-card p-4">
            <h2 className="font-display text-lg text-ink m-0">林遥 · 完整报告</h2>
            <p className="text-2xs text-ink-muted mt-1 mb-3">10 章全部解锁 · 更新于 2026-07-24</p>
            <div className="flex flex-wrap gap-2" id="export-actions">
              <button className="btn btn-small" id="export-pdf" type="button" aria-describedby="export-status" onClick={() => toast.info('导出 PDF（原型演示，已进入生成队列）')}><Icon name="download" />导出 PDF</button>
            </div>
            <p className="export-status text-2xs text-ink-muted mt-2 mb-0" id="export-status" role="status" aria-live="polite">上次导出：2026-07-24 10:12</p>
          </section>

          <div className="flex items-baseline justify-between">
            <h2 className="text-3xs font-ui tracking-widest text-ink-muted uppercase m-0">会话</h2>
            <span className="text-3xs text-ink-muted" id="session-count">{sessionList.length} 个会话</span>
          </div>
          <button className="w-full min-h-btn-sm inline-flex items-center justify-center gap-1 rounded-sm border border-dashed border-green-line bg-transparent text-xs text-green font-bold cursor-pointer hover:border-green hover:bg-green-soft" id="new-session" type="button" onClick={newSession}><Icon name="plus" size={14} />新建会话</button>
          <label className="sr-only" htmlFor="session-search">搜索会话标题</label>
          <input className="session-search w-full px-2 py-2 bg-paper-soft border border-control-border rounded-sm text-xs text-ink" id="session-search" type="search" placeholder="搜索会话标题" autoComplete="off" value={sessionSearch} onChange={(e) => setSessionSearch(e.target.value)} />
          <div className="flex flex-col gap-1" id="session-list">
            {visibleSessions.map((s) => (
              <div className={`group relative flex items-center gap-1 rounded-sm border transition-colors ${s.id === activeId ? 'border-green-line bg-green-soft' : 'border-transparent hover:bg-paper-sunk'}`} key={s.id}>
                {renamingId === s.id ? (
                  // 内联重命名输入框：Enter 提交 / Esc 取消 / 失焦兜底提交
                  <input
                    className="session-rename-input w-full min-h-9 px-2 bg-paper-soft border border-green-line rounded-sm text-xs text-ink"
                    value={renameValue}
                    maxLength={40}
                    autoFocus
                    aria-label="新的会话名称"
                    onChange={(e) => setRenameValue(e.target.value)}
                    onBlur={commitRename}
                    onKeyDown={(e: ReactKeyboardEvent<HTMLInputElement>) => {
                      if (e.key === 'Enter') { e.preventDefault(); commitRename() }
                      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cancelRename() }
                    }}
                  />
                ) : (
                  <button className="session-open flex-1 min-w-0 text-left px-2 py-2 bg-transparent border-0 cursor-pointer" type="button" onClick={() => openSession(s.id)}>
                    <span className={`flow-root truncate text-xs leading-snug ${s.id === activeId ? 'text-green font-bold' : 'text-ink'}`}>
                      {s.title}
                      {/* 未读红点：由 unread 数据驱动，打开会话后清除 */}
                      {s.unread ? (
                        <span className="ml-1 inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-red text-paper text-3xs font-bold align-middle" aria-label={`${s.unread} 条未读`}>{s.unread}</span>
                      ) : null}
                    </span>
                    <span className="flow-root text-3xs text-ink-muted mt-0.5">{s.time}</span>
                  </button>
                )}
                {/* 行尾操作：悬停/聚焦时浮现，避免常驻噪音 */}
                <div className="session-actions hidden group-hover:flex group-focus-within:flex shrink-0 pr-1">
                  <button className="session-act w-6 h-6 grid place-items-center rounded-sm border-0 bg-transparent text-ink-muted cursor-pointer hover:text-green hover:bg-paper-soft" type="button" aria-label="重命名" onClick={() => startRename(s.id, s.title)}><Icon name="edit" size={14} /></button>
                  <button className="session-act w-6 h-6 grid place-items-center rounded-sm border-0 bg-transparent text-ink-muted cursor-pointer hover:text-red hover:bg-paper-soft" type="button" aria-label="删除" onClick={() => requestDeleteSession(s.id)}><Icon name="close" size={14} /></button>
                </div>
              </div>
            ))}
          </div>
          <p className="session-empty text-2xs text-ink-muted m-0" id="session-empty" hidden={visibleSessions.length > 0}>没有匹配的会话，换个关键词试试。</p>

          <details className="chapter-jump border-t border-line pt-3">
            <summary className="cursor-pointer text-xs text-ink-secondary font-bold">报告章节快捷跳转 <span className="text-3xs text-ink-muted font-normal">{chapters.length} 章</span></summary>
            <nav className="report-chapters mt-2 flex flex-col gap-0.5" aria-label="报告章节">
              {chapters.map((c) => (
                <Link className={`flex items-center gap-2 rounded-sm px-2 py-1.5 text-2xs no-underline transition-colors ${c.current ? 'bg-green-soft text-green font-bold' : 'text-ink-secondary hover:bg-paper-sunk hover:text-ink'}`} key={c.no} to={`/chart/demo/report#chapter-${c.no}`}>
                  <span className="tabular-nums opacity-70">{c.no}</span><span className="truncate">第 {c.no} 章　{c.t}</span>
                </Link>
              ))}
            </nav>
          </details>
        </aside>

        {/* 中栏：消息流 + 输入区；内容限宽 760px 居中（--reading-max） */}
        <main className="relative min-w-0" id="main">
          <img className="decor-bamboo" src="/assets/bamboo.svg" alt="" />
          {/* 窄屏面板唤起入口：样式层暂无抽屉显隐支撑，先以 toast 占位 */}
          <div className="mobile-ai-tools flex lg:hidden gap-2 mb-3 relative z-1" aria-label="AI 追问辅助工具">
            <button className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-sm border border-line bg-paper-soft text-xs text-ink-secondary cursor-pointer hover:border-green-line hover:text-green" type="button" onClick={() => toast.info('「会话与报告」面板：桌面端常驻左侧栏（原型演示）')}><Icon name="chat" size={15} />会话与报告</button>
            <button className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-sm border border-line bg-paper-soft text-xs text-ink-secondary cursor-pointer hover:border-green-line hover:text-green" type="button" onClick={() => toast.info('「命盘与额度」面板：窄屏下随页面流展示于下方（原型演示）')}><Icon name="book" size={15} />命盘与额度</button>
          </div>
          <div className="max-w-reading w-full mx-auto flex flex-col gap-4">
            <header className="conversation-head text-center">
              <h1 className="font-display text-xl text-ink m-0">围绕报告继续追问</h1>
              <div className="head-meta mt-2 flex flex-wrap justify-center gap-2">
                {/* 律五徽章规格（质感轮 item8）：11px / 字距 .02em / 浅底深字 / 圆角 full；同排三枚统一口径 */}
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-soft text-green text-[11px] tracking-[0.02em]"><Icon name="leaf" size={12} /><span id="head-chart">林遥 · 乙木日主 · 月令申金</span></span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-soft text-green text-[11px] tracking-[0.02em] tabular-nums"><Icon name="chat" size={12} /><span data-quota-line>本月已用 {quotaUsed} / {quotaTotal} 次</span></span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-soft text-green text-[11px] tracking-[0.02em]"><Icon name="document" size={12} />依据：完整报告 10 章</span>
              </div>
            </header>

            {/* 消息流：内部独立滚动（max-h 约束），智能滚底逻辑依赖该容器 */}
            <section className="message-stream flex flex-col gap-4 max-h-[62vh] overflow-y-auto px-1 py-2" id="message-stream" ref={streamRef} aria-label="对话记录" aria-live="polite" aria-busy={status === 'thinking' || status === 'growing'}>
              {messages.length === 0 && status === 'idle' && (
                /* 新建会话后的空状态引导：文案 + CTA（§4 空状态规范） */
                <div className="assistant-row flex gap-3 items-start" key="empty">
                  <span className="assistant-mark shrink-0 w-8 h-8 grid place-items-center rounded-full border border-green-line bg-paper-soft font-display text-sm text-green" aria-hidden="true">木</span>
                  <article className="answer-card flex-1 min-w-0 p-4 rounded-lg rounded-tl-[4px] border border-line bg-paper-soft shadow-card">
                    <p className="serif-title text-lg text-ink m-0">新会话已就绪</p>
                    <p className="text-sm text-ink-secondary leading-relaxed mt-1 mb-0">可以围绕报告里的任何一章继续追问，也可以在右侧补充现实情况，让回答更贴合你的处境。</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button className="btn btn-small" type="button" onClick={() => inputRef.current?.focus()}>开始提问</button>
                      <Link className="btn btn-small btn-quiet" to="/chart/demo/report">先回顾报告</Link>
                    </div>
                  </article>
                </div>
              )}
              {messages.map((m, i) => m.role === 'user' ? (
                // 用户消息：墨绿底白字气泡，靠右；AI 消息：米白底细描边卡片，靠左
                // 气泡圆角 12px（rounded-lg）+ 指向角 4px（质感轮 item8）：靠近头像一侧顶角收小，暗示归属
                <div className="user-row flex gap-3 items-start justify-end" key={i}>
                  <div className="user-bubble max-w-[80%] px-4 py-3 rounded-lg rounded-tr-[4px] bg-green text-paper leading-normal shadow-green">{m.text}</div>
                  <span className="user-avatar shrink-0 w-8 h-8 grid place-items-center rounded-full bg-green-deep text-paper-on-dark font-display text-sm" aria-hidden="true">林</span>
                </div>
              ) : (
                <div className="assistant-row flex gap-3 items-start" key={i}>
                  <span className="assistant-mark shrink-0 w-8 h-8 grid place-items-center rounded-full border border-green-line bg-paper-soft font-display text-sm text-green" aria-hidden="true">木</span>
                  <article className="answer-card flex-1 min-w-0 p-4 rounded-lg rounded-tl-[4px] border border-line bg-paper-soft shadow-card">
                    {'sections' in m ? (
                      m.sections.map((sec, idx) => renderSection(sec, idx))
                    ) : (
                      <p>{m.text}</p>
                    )}
                    {/* 操作行：结构化与纯文本型回答都提供（复制 + 按消息分片的反馈） */}
                    <div className="msg-actions mt-3 pt-2 border-t border-line-soft flex flex-wrap gap-1">
                      <button className="msg-action inline-flex items-center gap-1 px-2 py-1 rounded-sm border-0 bg-transparent text-2xs text-ink-secondary cursor-pointer hover:bg-paper-sunk hover:text-green" type="button" onClick={() => copyMessage(i)}><Icon name="document" size={13} />复制回答</button>
                      <button className={`msg-action inline-flex items-center gap-1 px-2 py-1 rounded-sm border-0 bg-transparent text-2xs cursor-pointer ${feedbackByMsg[i] === 'helpful' ? 'bg-green-soft text-green font-bold' : 'text-ink-secondary hover:bg-paper-sunk hover:text-green'}`} type="button" aria-pressed={feedbackByMsg[i] === 'helpful'} onClick={() => toggleFeedback(i, 'helpful')}><Icon name="thumb-up" size={13} />有帮助</button>
                      <button className={`msg-action inline-flex items-center gap-1 px-2 py-1 rounded-sm border-0 bg-transparent text-2xs cursor-pointer ${feedbackByMsg[i] === 'improve' ? 'bg-gold-soft text-gold-text font-bold' : 'text-ink-secondary hover:bg-paper-sunk hover:text-green'}`} type="button" aria-pressed={feedbackByMsg[i] === 'improve'} onClick={() => toggleFeedback(i, 'improve')}><Icon name="hand" size={13} />需改进</button>
                    </div>
                    {/* AI 输出段落尾部免责（§5） */}
                    <p className="mt-3 pt-2 border-t border-line-soft text-2xs text-ink-muted mb-0">AI 生成 · 仅供娱乐参考，不构成医疗、投资、法律或婚恋决策建议</p>
                  </article>
                </div>
              ))}
              {/* 生成中：thinking 态三点跳动轻气泡 / growing 态流式文本上屏 + 底部轻占位 */}
              {(status === 'thinking' || status === 'growing') && (
                <div className="assistant-row flex gap-3 items-start" key="gen">
                  <span className="assistant-mark shrink-0 w-8 h-8 grid place-items-center rounded-full border border-green-line bg-paper-soft font-display text-sm text-green" aria-hidden="true">木</span>
                  <article className="answer-card flex-1 min-w-0 p-4 rounded-lg rounded-tl-[4px] border border-line bg-paper-soft shadow-card">
                    {status === 'thinking' ? (
                      <p className="text-2xs text-ink-secondary inline-flex items-center gap-1.5 m-0">
                        {chatMeta.streamingHint}
                        <span className="inline-flex items-end gap-0.5" aria-hidden="true">
                          <span className="w-1 h-1 rounded-full bg-green animate-bounce motion-reduce:animate-none" />
                          <span className="w-1 h-1 rounded-full bg-green animate-bounce motion-reduce:animate-none [animation-delay:0.15s]" />
                          <span className="w-1 h-1 rounded-full bg-green animate-bounce motion-reduce:animate-none [animation-delay:0.3s]" />
                        </span>
                      </p>
                    ) : (
                      <>
                        {/* 流式正文：已生成部分实时上屏，光标示意输出中 */}
                        <p className="leading-relaxed whitespace-pre-wrap">{replyText}<span className="inline-block w-0.5 h-[1.1em] bg-green align-middle motion-safe:animate-pulse" aria-hidden="true" /></p>
                        {/* 流式未完：文本下方轻占位条（替代原卡中卡骨架） */}
                        <div className="mt-3 space-y-2" aria-hidden="true">
                          <div className="h-3 rounded-sm bg-paper-sunk animate-pulse w-full" />
                          <div className="h-3 rounded-sm bg-paper-sunk animate-pulse w-2/3" />
                        </div>
                        <p className="sr-only" role="status">回答正在逐段生成中，已输出 {replyText.length} 字。</p>
                      </>
                    )}
                  </article>
                </div>
              )}
              {/* 失败 / 超时：提供「重新生成」，超时另给「取消」（cancel 已放行 timeout 态，可正常退出） */}
              {(status === 'error' || status === 'timeout') && (
                <div className="assistant-row flex gap-3 items-start" key="err">
                  <span className="assistant-mark shrink-0 w-8 h-8 grid place-items-center rounded-full border border-red-line bg-red-soft font-display text-sm text-red" aria-hidden="true">木</span>
                  <article className="answer-card flex-1 min-w-0 p-4 rounded-lg rounded-tl-[4px] border border-red-line bg-red-soft shadow-card">
                    <p className="text-red m-0" role="alert">{status === 'timeout' ? '生成超过 30 秒，已自动停止。' : errorMsg || '生成出错，请重试。'}</p>
                    <div className="msg-actions mt-3 flex flex-wrap gap-1">
                      <button className="msg-action inline-flex items-center gap-1 px-2 py-1 rounded-sm border-0 bg-transparent text-2xs text-ink-secondary cursor-pointer hover:bg-paper-sunk hover:text-green" type="button" onClick={regenerate}><Icon name="refresh" size={13} />重新生成</button>
                      {status === 'timeout' && <button className="msg-action inline-flex items-center gap-1 px-2 py-1 rounded-sm border-0 bg-transparent text-2xs text-ink-secondary cursor-pointer hover:bg-paper-sunk hover:text-red" type="button" onClick={cancel}><Icon name="close" size={13} />取消</button>}
                    </div>
                  </article>
                </div>
              )}
            </section>
            <p className="sr-only" id="stream-status" role="status" aria-live="polite" />

            <details className="suggest-box rounded-lg border border-line bg-paper-soft">
              <summary className="cursor-pointer px-4 py-3 text-xs text-ink-secondary font-bold">可以这样问 <span className="text-3xs text-ink-muted font-normal">{suggestions.length} 条针对你命盘的追问</span></summary>
              <div className="suggest-grid px-4 pb-4 grid sm:grid-cols-2 gap-2" id="suggest-grid">
                {suggestions.map((s, idx) => (
                  <button className="suggest-card text-left px-3 py-2 rounded-md border border-line-soft bg-paper-soft text-2xs text-ink-secondary leading-snug cursor-pointer transition-colors hover:border-green-line hover:text-green hover:bg-green-soft" type="button" key={idx} onClick={() => { setInputText(s); inputRef.current?.focus() }}>{s}</button>
                ))}
              </div>
            </details>

            {/* 输入区：类名 chat-composer 避开 legacy daily.css 的 .composer 同名污染 */}
            <form className="chat-composer paper-card p-4" id="chat-form" noValidate onSubmit={(e: FormEvent<HTMLFormElement>) => { e.preventDefault(); send() }}>
              <label className="sr-only" htmlFor="chat-message">继续追问</label>
              {/* Ctrl/Cmd+Enter 发送：收敛到 composer 自身的 onKeyDown，不再全局监听 */}
              {/* 律二/质感轮 item8：focus 态 2px 绿描边走令牌（ring-green-2 = --focus-ring #2d7759）；
                  原 ring-3 非默认档位实际不生效，顺手修正为 ring-2 才真正落规格 */}
              <textarea id="chat-message" ref={inputRef} name="message" placeholder="接着问，或补充现实情况以获得更具体的建议……" aria-describedby="composer-help chat-feedback" maxLength={1000} required value={inputText} disabled={status === 'thinking' || status === 'growing'} onChange={(e) => setInputText(e.target.value)} onKeyDown={(e: ReactKeyboardEvent<HTMLTextAreaElement>) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); send() } }} className="w-full min-h-[92px] p-3 rounded-sm border border-control-border bg-paper-soft text-sm text-ink leading-normal resize-y disabled:opacity-60 focus:border-green focus:outline-none focus:ring-2 focus:ring-green-2/40" />
              <p className="sr-only" id="composer-help">按 Ctrl / Cmd + Enter 发送，生成过程中按 Esc 可中断。</p>
              {/* 文案不暴露裸路由：指向右侧额度卡与定价页 */}
              <p className="composer-feedback text-2xs text-red mt-2 mb-0" id="chat-feedback" role="status" aria-live="polite">{quotaExhausted ? '本月追问额度已用完，可在右侧额度卡升级，或前往定价页了解加量包。' : ''}</p>
              {/* 附件回显：选中后展示文件名，可移除（原型不实际上传） */}
              <p className="attachment-status text-2xs text-ink-secondary mt-2 mb-0" id="attachment-status" role="status" aria-live="polite" hidden={!attachmentName}>
                已选择附件：{attachmentName}（原型演示，不实际上传）
                <button type="button" className="ml-2 underline underline-offset-2 text-green" onClick={() => setAttachmentName('')}>移除</button>
              </p>
              <div className="composer-footer mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="composer-tools">
                  <input id="attachment-input" ref={fileInputRef} type="file" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) setAttachmentName(f.name); e.target.value = '' }} />
                  <button className="composer-tool inline-flex items-center gap-1 px-2 py-1 rounded-sm border-0 bg-transparent text-2xs text-ink-secondary cursor-pointer hover:text-green" id="attachment-button" type="button" onClick={() => fileInputRef.current?.click()}><Icon name="box" size={14} />添加附件</button>
                </div>
                <div className="export-row flex gap-2">
                  {(status === 'thinking' || status === 'growing' || status === 'timeout') && (
                    <button className="btn btn-small" id="stop-button" type="button" onClick={cancel}><Icon name="close" size={15} />中断生成</button>
                  )}
                  <button className="btn btn-primary" id="send-button" type="submit" disabled={quotaExhausted || status === 'thinking' || status === 'growing' || !inputText.trim()}><Icon name="arrow" size={14} /><span>发送</span></button>
                </div>
              </div>
            </form>
            {/* 律二：额度数字 tabular-nums，刷新/变化时不跳动 */}
            <p className="quota text-center text-3xs text-ink-muted m-0 tabular-nums" id="quota-line">本月已用 <strong>{quotaUsed}</strong> / {quotaTotal} 次 · {chatMeta.resetText}{quotaExhausted ? ' · 已用完' : ''}</p>
          </div>
        </main>

        {/* 右栏：命盘、现实情况与额度（<1024px 收合，随页面流展示于消息区之后） */}
        <aside className="flex flex-col gap-4 min-w-0" id="ai-context-panel" aria-label="命盘、现实情况与额度">
          <h2 className="context-title flex items-center gap-1.5 font-display text-lg text-ink m-0"><Icon name="book" size={17} />本次回答参考的信息</h2>

          <section className="context-section paper-card p-4">
            <h3 className="text-3xs font-ui tracking-widest text-ink-muted uppercase m-0 mb-2">来源报告</h3>
            <div className="source-card flex items-center gap-2 p-2 rounded-md border border-line-soft bg-paper-soft">
              <Icon name="document" size={16} className="shrink-0 text-green" />
              <div className="min-w-0 flex-1"><strong className="flow-root text-xs text-ink truncate">林遥 · 完整报告</strong><small className="flow-root text-3xs text-ink-muted">10 章 · 更新于 2026-07-24</small></div>
              <Icon name="check" size={14} className="shrink-0 text-green" />
            </div>
          </section>

          <section className="context-section paper-card p-4">
            <h3 className="text-3xs font-ui tracking-widest text-ink-muted uppercase m-0 mb-2">最近一个问题</h3>
            <div className="recent-question text-2xs text-ink-secondary leading-relaxed" id="latest-question">{latestUserQuestion}</div>
          </section>

          <section className="context-section paper-card p-4">
            <h3 className="text-3xs font-ui tracking-widest text-ink-muted uppercase m-0 mb-2">命盘摘要</h3>
            <div className="mini-pillars grid grid-cols-4 gap-1.5" id="mini-pillars">
              <div className="mini-pillar flex flex-col items-center gap-1 py-2 rounded-sm border border-line-soft bg-paper-soft"><span className="mini-label text-3xs text-ink-muted">年柱</span><span className="mini-pair font-display text-lg leading-none"><span className="text-wood">甲</span><span className="text-earth">戌</span></span></div>
              <div className="mini-pillar flex flex-col items-center gap-1 py-2 rounded-sm border border-line-soft bg-paper-soft"><span className="mini-label text-3xs text-ink-muted">月柱</span><span className="mini-pair font-display text-lg leading-none"><span className="text-water">壬</span><span className="text-metal">申</span></span></div>
              <div className="mini-pillar active flex flex-col items-center gap-1 py-2 rounded-sm border border-green-line bg-green-soft"><span className="mini-label text-3xs text-green font-bold">日柱</span><span className="mini-pair font-display text-lg leading-none"><span className="text-wood">乙</span><span className="text-water">亥</span></span></div>
              <div className="mini-pillar flex flex-col items-center gap-1 py-2 rounded-sm border border-line-soft bg-paper-soft"><span className="mini-label text-3xs text-ink-muted">时柱</span><span className="mini-pair font-display text-lg leading-none"><span className="text-metal">庚</span><span className="text-earth">辰</span></span></div>
            </div>
          </section>

          <section className="context-section paper-card p-4">
            <h3 className="text-3xs font-ui tracking-widest text-ink-muted uppercase m-0 mb-2">回答会用到的结构要点</h3>
            <div className="focus-list flex flex-col gap-2">
              <div className="focus-item flex items-start gap-2"><span className="focus-icon shrink-0 mt-0.5 w-1 self-stretch rounded-full bg-gold" aria-hidden="true" /><div className="min-w-0"><strong className="text-xs text-ink font-bold">官印相生</strong><small className="flow-root text-2xs text-ink-secondary leading-snug">时干庚、月令申两处正官，月干壬正印透出</small></div></div>
              <div className="focus-item flex items-start gap-2"><span className="focus-icon shrink-0 mt-0.5 w-1 self-stretch rounded-full bg-gold" aria-hidden="true" /><div className="min-w-0"><strong className="text-xs text-ink font-bold">正财分居年时</strong><small className="flow-root text-2xs text-ink-secondary leading-snug">资源边界会反复重划</small></div></div>
              <div className="focus-item flex items-start gap-2"><span className="focus-icon shrink-0 mt-0.5 w-1 self-stretch rounded-full bg-gold" aria-hidden="true" /><div className="min-w-0"><strong className="text-xs text-ink font-bold">输出通道偏薄</strong><small className="flow-root text-2xs text-ink-secondary leading-snug">表达与呈现要靠刻意练习</small></div></div>
            </div>
          </section>

          <section className="context-section paper-card p-4">
            <h3 className="text-3xs font-ui tracking-widest text-ink-muted uppercase m-0 mb-2">你补充的现实情况</h3>
            <div className="fact-list flex flex-col gap-1.5" id="fact-list">
              {facts.map((f, j) => (
                <div className="fact-chip flex items-center gap-2 px-2 py-1.5 rounded-sm border border-line-soft bg-paper-soft text-2xs text-ink" key={j}><Icon name="document" size={13} className="shrink-0 text-ink-muted" /><span className="flex-1 min-w-0">{f}</span><button className="remove-fact shrink-0 w-5 h-5 grid place-items-center rounded-full border-0 bg-transparent text-ink-muted cursor-pointer hover:text-red hover:bg-red-soft" aria-label="删除" onClick={() => removeFact(j)}><Icon name="close" size={12} /></button></div>
              ))}
            </div>
            <button className="add-fact mt-2 inline-flex items-center gap-1 px-2 py-1.5 rounded-sm border border-dashed border-green-line bg-transparent text-2xs text-green cursor-pointer hover:border-green hover:bg-green-soft" id="add-fact-button" type="button" aria-expanded={factEditorOpen} onClick={() => setFactEditorOpen((v) => !v)}><Icon name="plus" size={13} />添加现实情况</button>
            {factEditorOpen && (
              <div className="fact-editor mt-2 p-2 rounded-sm border border-line-soft bg-paper-sunk" id="fact-editor">
                <label className="flow-root text-2xs text-ink-secondary mb-1" htmlFor="new-fact">新增一条</label>
                <input id="new-fact" className="w-full px-2 py-1.5 rounded-sm border border-control-border bg-paper-soft text-xs text-ink" type="text" maxLength={80} placeholder="例：计划三个月内开始面试" value={newFactValue} onChange={(e) => setNewFactValue(e.target.value)} onKeyDown={(e: ReactKeyboardEvent<HTMLInputElement>) => { if (e.key === 'Enter') addFact() }} />
                <div className="fact-editor-actions mt-2 flex justify-end gap-2">
                  <button id="cancel-fact" className="px-2 py-1 rounded-sm border border-line bg-paper-soft text-2xs text-ink-secondary cursor-pointer hover:text-ink" type="button" onClick={() => { setFactEditorOpen(false); setNewFactValue('') }}>取消</button>
                  <button id="confirm-fact" className="px-2 py-1 rounded-sm border border-green bg-green text-paper text-2xs cursor-pointer hover:bg-green-deep disabled:opacity-50" type="button" onClick={addFact} disabled={!newFactValue.trim()}>添加</button>
                </div>
              </div>
            )}
          </section>

          <section className="context-section paper-card p-4">
            <div className="privacy-row">
              <span className="privacy-label inline-flex items-center gap-1.5 text-2xs text-gold-text font-bold"><LockIcon size={13} />本轮不写入历史</span>
            </div>
            <p className="privacy-copy mt-1.5 mb-0 text-2xs text-ink-muted leading-relaxed" id="privacy-copy">开启后，这一轮追问只在当前屏幕上呈现，不写入左侧会话历史，也不并入长期档案。</p>
          </section>

          <section className="context-section paper-card p-4">
            <h3 className="text-3xs font-ui tracking-widest text-ink-muted uppercase m-0 mb-2">追问额度</h3>
            {/* 类名 chat-quota-card 避开 legacy dashboard.css 的 .quota-card 同名污染 */}
            <div className="chat-quota-card rounded-md border border-gold-line bg-gold-soft p-3">
              <p className="m-0 text-2xs text-ink-secondary leading-relaxed tabular-nums">本月已用 <strong data-quota-used>{quotaUsed}</strong> / {quotaTotal} 次，剩余 <strong data-quota-left>{quotaRemaining}</strong> 次{quotaExhausted ? '（已用完）' : ''}</p>
              <p data-quota-note className="mt-1 mb-2 text-2xs text-ink-muted leading-relaxed">{chatMeta.quotaNote}</p>
              {quotaExhausted ? <Link to="/pricing" className="text-2xs text-gold-text font-bold underline underline-offset-2">本月额度已用完 · 升级会员或加量包 <Icon name="arrow" size={13} /></Link> : <Link to="/pricing" className="text-2xs text-gold-text font-bold underline underline-offset-2">查看会员权益与加量包</Link>}
            </div>
          </section>
        </aside>

        {/* 删除会话二次确认（危险操作走 ConfirmModal，替代 window.confirm） */}
        <ConfirmModal
          open={pendingDelete !== null}
          title="删除会话"
          description={`确认删除会话「${pendingDelete?.title ?? ''}」吗？删除后不可恢复。`}
          confirmText="删除"
          cancelText="暂不删除"
          danger
          onConfirm={confirmDeleteSession}
          onCancel={() => setPendingDelete(null)}
        />
      </div>
    </div>
  )
}

/** 渲染一个结构化回答分段 */
function renderSection(sec: Section, idx: number) {
  if (sec.kind === 'conclusion') {
    return (
      <section className="answer-section" key={idx}>
        <h2 className="answer-heading flex items-baseline gap-2 font-display text-md text-ink mt-0 mb-2"><span className="answer-no inline-grid place-items-center w-5 h-5 rounded-full bg-green-soft text-green text-3xs font-bold self-center" aria-hidden="true">{idx + 1}</span>{sec.title}</h2>
        <p>{sec.text}</p>
      </section>
    )
  }
  if (sec.kind === 'reasons' || sec.kind === 'reality') {
    return (
      <section className="answer-section" key={idx}>
        <h2 className="answer-heading flex items-baseline gap-2 font-display text-md text-ink mt-0 mb-2"><span className="answer-no inline-grid place-items-center w-5 h-5 rounded-full bg-green-soft text-green text-3xs font-bold self-center" aria-hidden="true">{idx + 1}</span>{sec.title}</h2>
        <ul className="list-none p-0 m-0 space-y-2 text-sm leading-normal text-ink">{sec.items?.map((it, j) => <li key={j}>{it}</li>)}</ul>
      </section>
    )
  }
  if (sec.kind === 'actions') {
    return (
      <section className="answer-section" key={idx}>
        <h2 className="answer-heading flex items-baseline gap-2 font-display text-md text-ink mt-0 mb-2"><span className="answer-no inline-grid place-items-center w-5 h-5 rounded-full bg-green-soft text-green text-3xs font-bold self-center" aria-hidden="true">4</span>{sec.title}</h2>
        {/* 类名 chat-action-check 避开 legacy daily.css 的 .action-check 同名污染 */}
        <div className="chat-action-checks flex flex-col gap-1.5">{sec.checks?.map((c, j) => <div className="chat-action-check flex items-start gap-2 text-sm leading-snug text-ink" key={j}><span className="shrink-0 mt-1 w-1.5 h-1.5 rounded-full border border-green" aria-hidden="true" /><span>{c}</span></div>)}</div>
        {sec.cite && (
          <a className="citation inline-flex items-center gap-1.5 mt-3 text-2xs text-green no-underline underline-offset-2 hover:underline" href={`/chart/demo/report#chapter-${sec.cite.no}`}>
            <Icon name="book" size={13} />依据：{sec.cite.label}
          </a>
        )}
      </section>
    )
  }
  return null
}
