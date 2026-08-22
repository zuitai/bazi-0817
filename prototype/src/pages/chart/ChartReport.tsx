// ============================================================
// 文件作用：报告页（1:1 复刻旧项目 report.html 的结构、类名、装饰位；接入 AI 分章生成状态机）
// 使用方：  路由 /chart/:id/report
// 对外暴露：<ChartReport>
// 纪律：    reader-shell / chapter-sidebar / chapter-nav / chapter-link / report-head / page-head /
//           chapter-paper / evidence-chips / luck-section / luck-step / evidence-sidebar / save-note 保留；
//           首屏生成状态机（GeneratingSkeleton → 完成；失败重试 + 取消兜底）；reportSections locked 章折叠为会员解锁（UnlockGuideModal）；
//           章节目录当前章高亮 + 快捷跳转锚点；导出 PDF / 收藏接 toast；命盘标签真实切换
// 批次 A：  超时守卫移入 startGenerating（重试后新链同样受守卫）；person-select 接 useOverlay
//           （Esc / 外点关闭，无遮罩浮层走 closeOnOutsidePointer）；目录「会员章」锁标 由 section.locked 驱动；
//           toc-feedback 播报章节切换；阅读进度随滚动回写（scrollspy + rAF 节流），完成态显示「已读完」；
//           smooth 滚动尊重 prefers-reduced-motion；锚点补 scroll-margin-top 防 sticky 头遮挡；
//           「约 1–2 分钟」「查看缓存版」改为诚实表述；收藏点击后置实心并禁用；
//           首屏生成链的启动与定时器清理合入同一 effect（StrictMode 双挂载安全，
//           打回修复：原 startedRef 防重入会在 dev 双执行序列下永久卡死生成中）
// 信息减负（G3，2026-08-22）：① 目录免费/会员标记降噪——免费章标「免费试读」文字徽章，
//           会员章只留小锁标识，不再逐章印「会员章」；② 依据双份差异化——章节卡内 chips 为首句摘要，
//           右栏「本章判断依据」为完整版 + 补充说明文字；③ 已生成过的报告不再重复假等待
//           （模块级 flag 记忆，首次仍走完整状态机）；④ 页头模型/生成时间/语言收敛为一行次级小字；
//           ⑤ 页尾 save-note 免责删除（全局页脚已有）；⑥ 命盘切换切 mocks/charts.ts 4 盘真源（律六）。
// ============================================================

import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../../components/ui/Icon'
import { LockIcon } from '../../components/ui/LockIcon'
import { GeneratingSkeleton } from '../../components/ui/GeneratingSkeleton'
import { UnlockGuideModal } from '../../components/ui/UnlockGuideModal'
import { useOverlay } from '../../components/ui/useOverlay'
import { toast } from '../../components/ui/Toast'
import { reportSections, reportMeta, type ReportSection } from '../../mocks/report'
import { chartList } from '../../mocks/charts'

// ---------- 生成状态机 ----------
type Phase = 'generating' | 'failed' | 'done'
/** 生成骨架展示时长（原型示意；真实为 AI 流式生成） */
const GEN_MS = 1600
/** 生成超时守卫时长（§6：页面内任何"生成中"超过 30 秒 → 提示可能超时并可取消） */
const GEN_TIMEOUT_MS = 30000

// 假等待记忆（律二·减少无效操作）：同一会话内已成功生成过一次报告，再次进页直接展示，
// 不再重复 1.6s 骨架等待；首次进入仍走完整状态机（骨架/取消/失败重试不回退）。
// 真实工程对应「服务端已生成过的报告走缓存」。
let reportGeneratedOnce = false

// ---------- 目录章节 ----------
interface NavChapter { id: string; no: string; name: string; locked: boolean }

// ---------- 命盘切换（律六：4 盘清单切 mocks/charts.ts 真源；mock 仅一份 reportSections，
// 此处分标签示意真实切换，正文共用同一份原型数据；阅读状态标签由 progress 派生） ----------
const personTabs = chartList.map((c) => ({
  key: c.id,
  name: c.name,
  relation: c.relation,
  birthDate: c.birth,
  tag: c.progress >= 100 ? '已读' : c.progress > 0 ? '在读' : '未读',
}))

/** 由 reportSections 派生侧栏目录（章节横向序即当前章跳转目标；locked 随真源透传驱动锁标展示） */
function buildChapters(sections: ReportSection[]): NavChapter[] {
  return sections.map((sec, ix) => ({ id: sec.id, no: String(ix + 1).padStart(2, '0'), name: sec.title, locked: sec.locked }))
}

/** 用户偏好减弱动效时改用瞬时跳转（§8：prefers-reduced-motion 下禁用滚动动画） */
function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** 依据条目的摘要版（章节卡内 chips 用）：取首句——完整版在右栏「本章判断依据」，两处定位差异化不逐字重复 */
function evidenceBrief(ev: string): string {
  const cut = ev.indexOf('。')
  return cut > 0 ? ev.slice(0, cut + 1) : ev
}

/** 单个章节正文：免费摘要 + 依据；locked 时正文折叠为会员引导 */
function ChapterCard({ section, onUnlock, current, no }: { section: ReportSection; onUnlock: (s: ReportSection) => void; current: boolean; no: string }) {
  return (
    // scroll-margin-top：锚点落点让开 sticky 头部高度（与 report.css 中 .block 的既有先例同口径）
    <article
      className={`paper-card p-4 sm:p-6${current ? ' border border-line-strong' : ''}`}
      id={section.id}
      style={{ scrollMarginTop: 'calc(var(--header-h) + var(--space-4))' }}
      aria-current={current ? 'true' : undefined}
    >
      {/* 章节号 0.6em 弱化（质感轮 item6）：序号退为辅助，标题层级唯一主导；与左目录编号口径一致 */}
      <h2 className="serif-title text-xl text-ink flex items-baseline gap-2">
        <span className="text-[0.6em] text-ink-muted font-normal tracking-widest tabular-nums">{no}</span>
        <span className="text-ink-muted">{section.icon}</span> {section.title}
      </h2>

      {/* 免费能见：小结。长文阅读行高 1.75 + 行宽受限 --reading-max（质感轮 item6） */}
      <p className="mt-2 text-sm text-ink-secondary leading-[1.75] max-w-[var(--reading-max)]">{section.summary}</p>

      {/* 免费可见：依据摘要（首句）——完整依据与「怎么读」在右栏本章详情区，避免同屏逐字双份 */}
      <section className="block mt-4" aria-labelledby={`${section.id}-basis`}>
        <h3 className="block-title" id={`${section.id}-basis`}>判断依据 <span className="block-kicker">逐条对照盘面事实（摘要）</span></h3>
        <ol className="evidence-chips">
          {section.evidence.map((ev, i) => <li key={i}>{evidenceBrief(ev)}</li>)}
        </ol>
      </section>

      {/* locked：正文折叠，给会员解锁入口（预览文字同长文行高/行宽规格） */}
      {section.locked && (
        <div className="mt-4 border-t border-line-soft pt-4">
          <p className="text-sm text-ink-secondary leading-[1.75] max-w-[var(--reading-max)]">{section.fullPreview}</p>
          <button
            className="btn btn-small mt-3"
            type="button"
            onClick={() => onUnlock(section)}
          >
            <LockIcon size={14} /> 会员解锁完整解读
          </button>
        </div>
      )}
    </article>
  )
}

export function ChartReport() {
  // 假等待记忆：本会话已生成过则直接进完成态（首次仍走 generating 完整状态机）
  const [phase, setPhase] = useState<Phase>(reportGeneratedOnce ? 'done' : 'generating')
  const [unlockFor, setUnlockFor] = useState<ReportSection | null>(null)
  const [activeTab, setActiveTab] = useState(0)
  const [currentChapter, setCurrentChapter] = useState<string>(reportSections[0]?.id ?? '')
  const [readPercent, setReadPercent] = useState(0) // 阅读进度百分比（scrollspy 回写）
  const [tocAnnounce, setTocAnnounce] = useState('') // 目录 aria-live 播报文本
  const [personOpen, setPersonOpen] = useState(false) // 命盘下拉展开
  const [favorited, setFavorited] = useState(false) // 收藏状态（一次性）
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const guardRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const doneRef = useRef<boolean>(false)
  const spyTickingRef = useRef(false)

  const chapters = buildChapters(reportSections)
  const activePerson = personTabs[activeTab]

  // 命盘下拉的交互三件套：Esc 关闭 + document 级外点关闭（无遮罩浮层的标准接法，
  // 与 LanguageSwitcher 同款）；下拉无需焦点陷阱
  const { containerRef: personSelectRef } = useOverlay<HTMLDivElement>({
    open: personOpen,
    onClose: () => setPersonOpen(false),
    trapFocus: false,
    closeOnOutsidePointer: true,
  })

  // 首屏进入生成链：启动与清理合入同一个 effect——React 18 StrictMode（dev）下
  // effect 按 setup→cleanup→setup 双执行，cleanup 清掉定时器后重挂 setup 会自然
  // 重启生成链；不能用 startedRef 之类防重入标记，否则「定时器被模拟卸载清光 +
  // 重挂不再重启」会让页面永久卡在生成中。生产单次挂载行为不变。
  useEffect(() => {
    startGenerating()
    return () => {
      // 卸载 / StrictMode 模拟卸载：生成主定时器 + 超时守卫一并清
      if (timer.current) clearTimeout(timer.current)
      if (guardRef.current) clearTimeout(guardRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // 完成态启动 scrollspy：正文滚动时回写「当前章高亮 + 阅读进度条」，rAF 节流
  useEffect(() => {
    if (phase !== 'done') return
    /** 判定线（视口 35% 高度）之上最近的章节即当前章；滚到页底记 100% */
    const update = () => {
      spyTickingRef.current = false
      const line = window.innerHeight * 0.35
      let idx = 0
      reportSections.forEach((sec, i) => {
        const el = document.getElementById(sec.id)
        if (el && el.getBoundingClientRect().top <= line) idx = i
      })
      if (reportSections[idx]) setCurrentChapter(reportSections[idx].id)
      const doc = document.documentElement
      const atBottom = window.scrollY + window.innerHeight >= doc.scrollHeight - 40
      setReadPercent(atBottom ? 100 : Math.round(((idx + 1) / Math.max(reportSections.length, 1)) * 100))
    }
    const onScroll = () => {
      if (spyTickingRef.current) return
      spyTickingRef.current = true
      requestAnimationFrame(update)
    }
    update() // 进入完成态先校准一次
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [phase])

  // 进入生成态；超时守卫在链内注册——首屏与每次「重试」的新链都各自带守卫
  function startGenerating() {
    doneRef.current = false
    setPhase('generating')
    if (timer.current) clearTimeout(timer.current)
    if (guardRef.current) clearTimeout(guardRef.current)
    timer.current = setTimeout(() => {
      doneRef.current = true
      reportGeneratedOnce = true // 成功生成后记忆：本会话再次进页不再假等待
      setPhase('done')
    }, GEN_MS)
    guardRef.current = setTimeout(() => { if (!doneRef.current) doFail() }, GEN_TIMEOUT_MS)
  }

  // 失败（显式，供抢占超时 / 取消使用）
  function doFail() {
    if (timer.current) clearTimeout(timer.current)
    if (guardRef.current) clearTimeout(guardRef.current)
    setPhase('failed')
  }

  // 取消 / 超时：进入失败，给「重试 / 先浏览免费摘要」（GeneratingSkeleton 内置秒表超 30s 后取消按钮出现，直达此处）
  const handleCancelGenerate = () => {
    doFail()
    toast.info('生成已暂停，可点「重试」继续')
  }

  // 失败区按钮：重试（startGenerating 内会重新挂守卫）
  const handleRetry = () => startGenerating()

  // 章节跳转：设当前章 + 播报 + 滚动到锚点（减弱动效偏好下用瞬时定位）
  const jumpToChapter = (ch: NavChapter) => {
    setCurrentChapter(ch.id)
    setTocAnnounce(`已跳转到第 ${ch.no} 章 · ${ch.name}`)
    document.getElementById(ch.id)?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })
  }

  // 命盘切换（真实切换标签；正文共用同一份原型，切换后标题与 toast 反映）
  const switchPerson = (index: number) => {
    setActiveTab(index)
    setPersonOpen(false) // 选中后收起下拉
    toast.info(`已切换：${personTabs[index]?.name}的示意盘面`)
  }

  // 解锁入口 → 弹会员引导
  const openUnlock = (sec: ReportSection) => setUnlockFor(sec)

  // 导出 PDF：toast 占位
  const exportPdf = () => toast.info('导出 PDF（原型演示，已进入生成队列）')

  // 收藏：一次性动作，收藏后置实心并禁用（不再可重复触发）
  const favorite = () => {
    if (favorited) return
    setFavorited(true)
    toast.success('已收藏本份报告（原型演示）')
  }

  return (
    <div className="reader-shell desktop-shell">
      {/* ==== 左目录 ==== */}
      <aside className="chapter-sidebar">
        <div className="reading-head">
          <span className="reading-label">阅读进度</span>
          <span className="reading-percent">{phase === 'done' ? (readPercent >= 100 ? '已读完' : `${readPercent}%`) : '—'}</span>
        </div>
        <span className="progress-track"><span style={{ width: phase === 'done' ? `${readPercent}%` : '0%' }} /></span>
        <p className="reading-count">共 {chapters.length} 章</p>

        <div className="toc-title">报告目录<small>{chapters.length} 章</small></div>
        <nav className="chapter-nav" aria-label="报告目录">
          {chapters.map((ch) => {
            const isCurrent = currentChapter === ch.id
            return (
              <button
                key={ch.id}
                type="button"
                className={`chapter-link${isCurrent ? ' is-current' : ''}`}
                data-current={isCurrent ? 'true' : undefined}
                onClick={() => jumpToChapter(ch)}
              >
                <span className="chapter-no">{ch.no}</span>
                <span className="chapter-link-main">
                  <span className="chapter-name">{ch.name}</span>
                  {/* G3 降噪：10 章里 8 章是会员章，不再逐章印「会员章」——
                      免费章标「免费试读」文字徽章，会员章只保留右侧小锁标识（下端 chapter-state） */}
                  {!ch.locked && <span className="chapter-time">免费试读</span>}
                </span>
                {ch.locked && <em className="chapter-state" title="会员章"><LockIcon size={12} /></em>}
              </button>
            )
          })}
        </nav>
        {/* 章节切换播报区（读屏用户通过 aria-live 感知跳转结果） */}
        <p className="toc-feedback" role="status" aria-live="polite">{tocAnnounce}</p>
        <Link className="back-report" to="/chart/new"><Icon name="plus" size={14} />为新的人创建命盘</Link>
      </aside>

      {/* ===== 主区 ===== */}
      <main className="chapter-content">
        <img className="decor-mountains" src="/assets/mountains.svg" alt="" />

        {/* 命盘切换 */}
        <div className="person-switcher" data-person-switcher>
          <label className="person-select-label" htmlFor="person-select">当前阅读：</label>
          <div className={`person-select${personOpen ? ' is-open' : ''}`} ref={personSelectRef}>
            <button className="person-select-trigger" type="button" aria-haspopup="listbox" aria-expanded={personOpen} onClick={() => setPersonOpen((v) => !v)}>
              <span className="person-select-current">
                <strong>{activePerson.name} · 分章报告</strong>
                <small>{activePerson.relation} · {activePerson.birthDate} · {activePerson.tag}</small>
              </span>
              <span className="person-select-chevron" aria-hidden="true"><Icon name="chevron-down" size={16} /></span>
            </button>
            <div className="person-select-panel" role="listbox" aria-label="选择命盘" hidden={!personOpen}>
              <div className="person-select-list">
                <div className="person-group-label">我的命盘 <span>{personTabs.length}</span></div>
                {personTabs.map((tab, idx) => (
                  <button
                    key={tab.key}
                    type="button"
                    role="option"
                    className={`person-option${activeTab === idx ? ' is-active' : ''}`}
                    aria-selected={activeTab === idx}
                    onClick={() => switchPerson(idx)}
                  >
                    <span className="person-option-main"><strong>{tab.name}</strong><small>{tab.relation} · {tab.birthDate}</small></span>
                    <span className="person-option-meta"><span className="person-option-latest">{tab.tag}</span></span>
                  </button>
                ))}
              </div>
              <div className="person-select-foot">已选择的人物会自动保存阅读位置。</div>
            </div>
          </div>
        </div>

        {/* 页头 */}
        <div className="report-head">
          <header className="page-head">
            <div className="page-head-main">
              <p className="person-mode" data-report-mode><Icon name="book" size={15} />分章报告 · {chapters.length} 章 · AI 生成</p>
              <h1 data-report-title>{activePerson.name} · AI 分章报告</h1>
              {/* G3（律一降权）：模型/生成时间/语言三段大字元信息收敛为一行次级小字，信息保留、视觉退层 */}
              <p className="mt-2 text-2xs text-ink-muted">{reportMeta.model} · 生成于 {reportMeta.generatedAt} · {reportMeta.language}</p>
            </div>
            <div className="head-actions">
              <button className="btn btn-small" type="button" onClick={exportPdf}><Icon name="download" />导出 PDF</button>
              <button
                className="btn btn-small"
                type="button"
                onClick={favorite}
                disabled={favorited}
                aria-pressed={favorited}
              >
                <Icon name={favorited ? 'star-filled' : 'star'} size={14} className="text-gold-text" />{favorited ? '已收藏' : '收藏'}
              </button>
              <Link className="btn btn-small btn-quiet" to="/pricing"><Icon name="shield" />会员权益</Link>
            </div>
          </header>
        </div>

        {/* 生成态（骨架内置秒表超 30s 自动出现「取消」，回调真实可达） */}
        {phase === 'generating' && (
          <div className="chapter-paper">
            <GeneratingSkeleton
              variant="report"
              hint="正在生成报告正文…"
              cancellable
              onCancel={handleCancelGenerate}
            />
            {/* 时长表述与 GEN_MS 一致，不夸大等待时间 */}
            <p className="reading-count" role="status" aria-live="polite">AI 正在整合 {chapters.length} 个章节（原型演示约 {Math.ceil(GEN_MS / 1000)} 秒完成）</p>
          </div>
        )}

        {/* 失败态 */}
        {phase === 'failed' && (
          <div className="paper-card p-4 sm:p-6 mt-4 border border-red-line bg-red-soft">
            <p className="serif-title text-lg text-ink">报告生成失败</p>
            <p className="text-sm text-ink-secondary mt-1">请检查网络后重试，也可先浏览已完成章节的免费摘要。</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button className="btn btn-primary" type="button" onClick={handleRetry}>重试</button>
              {/* 诚实措辞：此处实际渲染的是各章免费摘要部分，并非完整缓存 */}
              <button className="btn" type="button" onClick={() => setPhase('done')}>先浏览免费摘要</button>
            </div>
          </div>
        )}

        {/* 完成态：渲染 reportSections 各章（序号与左目录同源，padStart 两位） */}
        {phase === 'done' && (
          <div className="mt-6 space-y-6">
            {reportSections.map((sec, ix) => (
              <ChapterCard
                key={sec.id}
                section={sec}
                no={String(ix + 1).padStart(2, '0')}
                current={currentChapter === sec.id}
                onUnlock={openUnlock}
              />
            ))}
            {/* G3（律一）：页尾免责删除——标准免责句只保留全局页脚（UserLayout）一处 */}
          </div>
        )}
      </main>

      {/* ==== 右栏：本章判断依据（完整版——章节卡内 chips 仅首句摘要，两处定位差异化） ==== */}
      <aside className="evidence-sidebar" aria-label="本章判断依据">
        <h2 className="sidebar-title"><Icon name="book" />本章判断依据</h2>
        {(() => {
          const sec = reportSections.find((s) => s.id === currentChapter)
          if (!sec) return <p className="text-sm text-ink-secondary">请先选择一章。</p>
          return (
            <div className="space-y-3">
              <p className="text-sm text-ink-secondary">{sec.summary}</p>
              <ul className="notes-list">
                {sec.evidence.map((ev, i) => <li className="note-item" key={i}><p className="note-text">{ev}</p></li>)}
              </ul>
              {/* 完整说明文字（chips 摘要里没有的读法指引） */}
              <p className="text-2xs text-ink-muted leading-relaxed">章节卡内为首句摘要，此处为完整表述；每条依据都可回到盘面逐项核对，滚动正文时随当前章联动。</p>
            </div>
          )
        })()}
        <div data-boundary>
          <section className="uncertainty">
            <strong><Icon name="scale" />分析边界</strong>
            <p>各章节结论为盘面结构描述，不构成具体的医疗、投资、法律或婚恋决策建议。</p>
          </section>
        </div>
      </aside>

      {/* 解锁引导弹窗（UnlockGuideModal 内部已用 useOverlay 桥接） */}
      <UnlockGuideModal
        open={unlockFor !== null}
        onClose={() => setUnlockFor(null)}
        featureName={unlockFor ? unlockFor.title : '会员解读'}
        benefit={unlockFor ? unlockFor.summary : undefined}
      />
    </div>
  )
}
