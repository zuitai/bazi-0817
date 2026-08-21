// ============================================================
// 文件作用：报告页（1:1 复刻旧项目 report.html 的结构、类名、装饰位；接入 AI 分章生成状态机）
// 使用方：  路由 /chart/:id/report
// 对外暴露：<ChartReport>
// 纪律：    reader-shell / chapter-sidebar / chapter-nav / chapter-link / report-head / page-head /
//           chapter-paper / evidence-chips / luck-section / luck-step / evidence-sidebar / save-note 保留；
//           首屏生成状态机（GeneratingSkeleton → 完成；失败重试 + 取消兜底）；reportSections 5 章 locked 折叠为会员解锁（UnlockGuideModal）；
//           章节目录当前章高亮 + 快捷跳转锚点；导出 PDF / 收藏接 toast；命盘标签真实切换
// ============================================================

import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { GeneratingSkeleton } from '../../components/ui/GeneratingSkeleton'
import { UnlockGuideModal } from '../../components/ui/UnlockGuideModal'
import { toast } from '../../components/ui/Toast'
import { reportSections, reportMeta, type ReportSection } from '../../mocks/report'

// ---------- 生成状态机 ----------
type Phase = 'generating' | 'failed' | 'done'
/** 生成骨架展示时长（原型示意；真实为 AI 流式生成） */
const GEN_MS = 1600
/** 生成超时（原型抢占式：超 30s 提示重试） */
const GEN_TIMEOUT_MS = 30000

// ---------- 目录章节 ----------
interface NavChapter { id: string; no: string; name: string }

// ---------- 命盘切换（mock 仅一份 reportSections；此处分标签示意真实切换，正文共用同一份原型数据） ----------
const personTabs = [
  { key: 'linyao', name: '林遥', relation: '我的命盘', birthDate: '1994-08-17', tag: '在读' },
  { key: 'chenhuilan', name: '陈慧兰', relation: '母亲', birthDate: '1968-03-12', tag: '已读' },
  { key: 'zhouyan', name: '周砚', relation: '伴侣', birthDate: '1992-05-06', tag: '未读' },
]

/** 由 reportSections 派生侧栏目录（章节横向序即当前章跳转目标） */
function buildChapters(sections: ReportSection[]): NavChapter[] {
  return sections.map((sec, ix) => ({ id: sec.id, no: String(ix + 1).padStart(2, '0'), name: sec.title }))
}

/** 单个章节正文：免费摘要 + 依据；locked 时正文折叠为会员引导 */
function ChapterCard({ section, onUnlock, current }: { section: ReportSection; onUnlock: (s: ReportSection) => void; current: boolean }) {
  return (
    <article className={`paper-card p-4 sm:p-6${current ? ' border border-line-strong' : ''}`} id={section.id} aria-current={current ? 'true' : undefined}>
      <h2 className="serif-title text-xl text-ink flex items-center gap-2">
        <span className="text-ink-muted">{section.icon}</span> {section.title}
      </h2>

      {/* 免费能见：小结 */}
      <p className="mt-2 text-sm text-ink-secondary leading-relaxed">{section.summary}</p>

      {/* 免费可见：依据 */}
      <section className="block mt-4" aria-labelledby={`${section.id}-basis`}>
        <h3 className="block-title" id={`${section.id}-basis`}>判断依据 <span className="block-kicker">逐条对照盘面事实</span></h3>
        <ol className="evidence-chips">
          {section.evidence.map((ev, i) => <li key={i}>{ev}</li>)}
        </ol>
      </section>

      {/* locked：正文折叠，给会员解锁入口 */}
      {section.locked && (
        <div className="mt-4 border-t border-line-soft pt-4">
          <p className="text-sm text-ink-secondary leading-relaxed">{section.fullPreview}</p>
          <button
            className="btn btn-small mt-3"
            type="button"
            onClick={() => onUnlock(section)}
          >
            <span aria-hidden="true">🔒</span> 会员解锁完整解读
          </button>
        </div>
      )}
    </article>
  )
}

export function ChartReport() {
  const [phase, setPhase] = useState<Phase>('generating')
  const [unlockFor, setUnlockFor] = useState<ReportSection | null>(null)
  const [activeTab, setActiveTab] = useState(0)
  const [currentChapter, setCurrentChapter] = useState<string>(reportSections[0]?.id ?? '')
  const [personOpen, setPersonOpen] = useState(false) // 命盘下拉展开
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const doneRef = useRef<boolean>(false)

  const chapters = buildChapters(reportSections)
  const activePerson = personTabs[activeTab]

  // 清理定时器
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])

  // 首屏进入生成态；抢占式超时 ≥30s 仍未完成 → 失败重试
  useEffect(() => {
    startGenerating()
    const guard = setTimeout(() => { if (!doneRef.current) doFail() }, GEN_TIMEOUT_MS)
    return () => clearTimeout(guard)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // 进入生成态
  function startGenerating() {
    doneRef.current = false
    setPhase('generating')
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => { doneRef.current = true; setPhase('done') }, GEN_MS)
  }

  // 失败（显式，供抢占超时 / 取消使用）
  function doFail() {
    if (timer.current) clearTimeout(timer.current)
    setPhase('failed')
  }

  // 取消 / 超时：进入失败，给「重试 / 查看缓存」
  const handleCancelGenerate = () => {
    doFail()
    toast.info('生成已暂停，可点「重试」继续')
  }

  // 失败区按钮：重试
  const handleRetry = () => startGenerating()

  // 章节跳转：设当前章 + 滚动到锚点
  const jumpToChapter = (sec: ReportSection) => {
    setCurrentChapter(sec.id)
    document.getElementById(sec.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  // 命盘切换（真实切换标签；正文共用同一份原型，切换后标题与 toast 反映）
  const switchPerson = (index: number) => {
    setActiveTab(index)
    setPersonOpen(false) // 选中后收起下拉
    toast.info(`已切换：${personTabs[index]?.name}的示意盘面`)
  }

  // 解锁入口 → 弹会员引导
  const openUnlock = (sec: ReportSection) => setUnlockFor(sec)

  // 导出 / 收藏：接入 toast
  const exportPdf = () => toast.info('导出 PDF（原型演示，已进入生成队列）')
  const favorite = () => toast.success('已收藏本份报告（原型演示）')

  return (
    <div className="reader-shell desktop-shell">
      {/* ==== 左目录 ==== */}
      <aside className="chapter-sidebar">
        <div className="reading-head">
          <span className="reading-label">阅读进度</span>
          <span className="reading-percent">{phase === 'done' ? '自由' : '—'}</span>
        </div>
        <span className="progress-track"><span style={{ width: phase === 'done' ? '100%' : '0%' }} /></span>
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
                onClick={() => {
                  const sec = reportSections.find((s) => s.id === ch.id)
                  if (sec) jumpToChapter(sec)
                }}
              >
                <span className="chapter-no">{ch.no}</span>
                <span className="chapter-link-main">
                  <span className="chapter-name">{ch.name}</span>
                  <span className="chapter-time">会员章</span>
                </span>
                <em className="chapter-state">🔒</em>
              </button>
            )
          })}
        </nav>
        <p className="toc-feedback" role="status" aria-live="polite" />
        <Link className="back-report" to="/chart/new"><span aria-hidden="true">＋</span>为新的人创建命盘</Link>
      </aside>

      {/* ===== 主区 ===== */}
      <main className="chapter-content">
        <img className="decor-mountains" src="/assets/mountains.svg" alt="" />

        {/* 命盘切换 */}
        <div className="person-switcher" data-person-switcher>
          <label className="person-select-label" htmlFor="person-select">当前阅读：</label>
          <div className="person-select">
            <button className="person-select-trigger" type="button" aria-haspopup="true" aria-expanded={personOpen} onClick={() => setPersonOpen((v) => !v)}>
              <span className="person-select-current">
                <strong>{activePerson.name} · 分章报告</strong>
                <small>{activePerson.relation} · {activePerson.birthDate} · {activePerson.tag}</small>
              </span>
              <span className="person-select-chevron" aria-hidden="true"><span>⌄</span></span>
            </button>
            <div className="person-select-panel" hidden={!personOpen}>
              <div className="person-select-list">
                <div className="person-group-label">我的命盘 <span>{personTabs.length}</span></div>
                {personTabs.map((tab, idx) => (
                  <button
                    key={tab.key}
                    type="button"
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
              <p className="person-mode" data-report-mode><span aria-hidden="true">📖</span>分章报告 · {chapters.length} 章 · AI 生成</p>
              <h1 data-report-title>{activePerson.name} · AI 分章报告</h1>
              <div className="report-meta" data-report-meta>
                <div className="meta-chart">
                  <span><span className="meta-key">模型</span><b>{reportMeta.model}</b></span>
                  <span><span className="meta-key">生成</span><b>{reportMeta.generatedAt}</b></span>
                  <span><span className="meta-key">语言</span><b>{reportMeta.language}</b></span>
                </div>
              </div>
            </div>
            <div className="head-actions">
              <button className="btn btn-small" type="button" onClick={exportPdf}><span aria-hidden="true">⬇</span>导出 PDF</button>
              <button className="btn btn-small" type="button" onClick={favorite}><span aria-hidden="true">☆</span>收藏</button>
              <Link className="btn btn-small btn-quiet" to="/pricing"><span aria-hidden="true">🛡</span>会员权益</Link>
            </div>
          </header>
        </div>

        {/* 生成态 */}
        {phase === 'generating' && (
          <div className="chapter-paper">
            <GeneratingSkeleton
              variant="report"
              hint="正在生成报告正文…"
              cancellable
              onCancel={handleCancelGenerate}
            />
            <p className="reading-count" role="status" aria-live="polite">AI 正在整合 {chapters.length} 个章节（约 1–2 分钟）</p>
          </div>
        )}

        {/* 失败态 */}
        {phase === 'failed' && (
          <div className="paper-card p-4 sm:p-6 mt-4 border border-red-line bg-red-soft">
            <p className="serif-title text-lg text-ink">报告生成失败</p>
            <p className="text-sm text-ink-secondary mt-1">请检查网络后重试，也可先查看已生成章节。</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button className="btn btn-primary" type="button" onClick={handleRetry}>重试</button>
              <button className="btn" type="button" onClick={() => setPhase('done')}>查看缓存版</button>
            </div>
          </div>
        )}

        {/* 完成态：渲染 reportSections 各章 */}
        {phase === 'done' && (
          <div className="mt-6 space-y-6">
            {reportSections.map((sec) => (
              <ChapterCard
                key={sec.id}
                section={sec}
                current={currentChapter === sec.id}
                onUnlock={openUnlock}
              />
            ))}
            <p className="save-note"><span aria-hidden="true">🛡</span>{reportMeta.disclaimer}</p>
          </div>
        )}
      </main>

      {/* ==== 右栏：判断依据 ==== */}
      <aside className="evidence-sidebar" aria-label="本章判断依据">
        <h2 className="sidebar-title"><span aria-hidden="true">📖</span>本章判断依据</h2>
        {(() => {
          const sec = reportSections.find((s) => s.id === currentChapter)
          if (!sec) return <p className="text-sm text-ink-secondary">请先选择一章。</p>
          return (
            <div className="space-y-3">
              <p className="text-sm text-ink-secondary">{sec.summary}</p>
              <ul className="notes-list">
                {sec.evidence.map((ev, i) => <li className="note-item" key={i}><p className="note-text">{ev}</p></li>)}
              </ul>
            </div>
          )
        })()}
        <div data-boundary>
          <section className="uncertainty">
            <strong><span aria-hidden="true">⚖</span>分析边界</strong>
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