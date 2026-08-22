// ============================================================
// 文件作用：首页（1:1 复刻旧项目 index.html 的结构、类名、装饰位）
// 使用方：  路由 /
// 对外暴露：<Home>
// 纪律：    resume-strip / resume-card / home-hero / hero-grid / chart-card / chart-elements / chart-basis / journey / topic-section / home-topic / learning-entry / trust-section / review-card / home-bottom / sample-report / method-flow 全部 1:1 复刻
// 说明：    顶部会员回归条带为「已登录示例」呈现，原型阶段统一会员态，不做访客分支；
//           回归条带的日期与日干支由 new Date() 动态生成（不再写死示意值）；
//           名人盘面轮播的数据单一真源为 mocks/celebrity.ts（celebrityProfiles）：
//           已收录人物（ready=true）的四柱/十神/五行占比直接取真源详情，
//           整理中人物（ready=false）由真源的四柱字符串 + 日主解析派生；
//           本页不再内联任何盘面事实数据，避免与真源打架（2026-08-21 评审移交项修复）；
//           轮播切换走 .is-switching 过渡（先淡出 → 换内容 → 淡入），五行环 conic-gradient
//           与中心摘要随盘联动，容器支持 ←/→ 方向键；自动播放每 5 秒下一张，暂停时停止
//           （aria-live 已收敛，避免每 5 秒向读屏整块播报）；盘面为原型示意，非 bazi-core 实算
// ============================================================

import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { celebrityProfiles } from '../mocks/celebrity'
import { tenGodOf } from '../mocks/chartDetail'
import { Icon } from '../components/ui/Icon'
import { LockIcon } from '../components/ui/LockIcon'

// 五行速查：天干/地支字符 → 五行汉字（供整理中人物从四柱字符串解析五行）
const STEM_WX_HANZI: Record<string, string> = {
  甲: '木', 乙: '木', 丙: '火', 丁: '火', 戊: '土', 己: '土', 庚: '金', 辛: '金', 壬: '水', 癸: '水',
}
const BRANCH_WX_HANZI: Record<string, string> = {
  寅: '木', 卯: '木', 子: '水', 亥: '水', 巳: '火', 午: '火', 辰: '土', 戌: '土', 丑: '土', 未: '土', 申: '金', 酉: '金',
}
// 五行汉字 → 类名 / 英文键（环图渐变与 legend 的 key 都用它）
const WX_KEY: Record<string, string> = { 木: 'wood', 火: 'fire', 土: 'earth', 金: 'metal', 水: 'water' }
const WX_ORDER = ['木', '火', '土', '金', '水']

// 单柱（年/月/日/时）轮播视图：天干 + 地支 + 各自五行色名 + 十神
interface CelePillar {
  stem: string
  branch: string
  stemCls: string
  branchCls: string
  star: string
}

// 一位名人的完整轮播视图：四柱 + 五行构成 + 结论 + 依据 + 出处 + 跳转。
// 盘面事实数据（四柱/十神/五行）一律由 mocks/celebrity.ts 真源派生，本页不内联
interface Celebrity {
  id: string
  name: string
  field: string
  title: string
  subtitle: string
  pillars: CelePillar[]
  legend: { key: string; val: number; max: number; strong?: boolean }[]
  verdict: string
  basis: string
  source: string
}

// 五行汉字转类名（legend.key → 汉字）
const EL_NAME: Record<string, string> = { wood: '木', fire: '火', earth: '土', metal: '金', water: '水' }

// —— 今日日期与日干支（动态生成） ——
// 干支纪日以 60 甲子循环；锚点：1970-01-01 为辛巳日（甲子序 17，可由 1949-10-01 甲子日推算核对）
const GANZHI_STEMS = '甲乙丙丁戊己庚辛壬癸'
const GANZHI_BRANCHES = '子丑寅卯辰巳午未申酉戌亥'

/** 计算指定日期的日干支（UTC 天数取模，避免时区偏移影响） */
function ganzhiOfDay(d: Date): string {
  const days = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000)
  const n = (((days + 17) % 60) + 60) % 60
  return GANZHI_STEMS[n % 10] + GANZHI_BRANCHES[n % 12]
}

/**
 * 由名人真源（mocks/celebrity.ts 的 celebrityProfiles）构造首页轮播条目。
 * 已收录人物（ready=true）：四柱/十神/五行占比直接取真源详情，结论取真源第一条结构观察；
 * 整理中人物（ready=false）：真源仅有四柱字符串与日主——据此解析派生，
 * 五行按八字字面等权统计（示意口径，待真源补全详情后自动切换为加权口径）。
 * 真源缺该 slug 时返回 null（调用方过滤），不做静默兜底。
 */
function buildCarouselItem(slug: string): Celebrity | null {
  const profile = celebrityProfiles.find((p) => p.slug === slug)
  if (!profile) return null
  const detail = profile.detail

  let pillars: CelePillar[]
  let legend: Celebrity['legend']
  let verdict: string
  let basis: string
  let source: string

  if (detail) {
    // 已收录：盘面事实数据全部来自真源详情
    pillars = detail.pillars.map((col) => ({
      stem: col.s,
      branch: col.b,
      stemCls: WX_KEY[col.e1] ?? '',
      branchCls: WX_KEY[col.e2] ?? '',
      star: col.ten,
    }))
    // 五行占比合计 100：val 即百分比；占比最高者标 strong
    const topVal = Math.max(...detail.elements.map((e) => e.v))
    legend = detail.elements.map((e) => ({
      key: WX_KEY[e.e] ?? '',
      val: e.v,
      max: 100,
      strong: e.v === topVal,
    }))
    verdict = detail.observations[0]?.h ?? ''
    const birthSrc = detail.sources.find((s) => s.k === '出生')?.v ?? ''
    const refSrc = detail.sources.find((s) => s.k === '史料')?.v ?? ''
    basis = birthSrc ? `${birthSrc} 本盘仅作结构展示，真实工程由 bazi-core 在浏览器本地实算。` : ''
    source = refSrc ? `史料出处：${refSrc}` : ''
  } else {
    // 整理中：从真源的四柱字符串解析派生（十神按日主推算，与详情页同一套规则）
    const cols = profile.ganzhi.split(' · ').map((pair) => ({ s: pair[0], b: pair[1] }))
    const dayStem = profile.dayMaster[0]
    pillars = cols.map((col, idx) => ({
      stem: col.s,
      branch: col.b,
      stemCls: WX_KEY[STEM_WX_HANZI[col.s]] ?? '',
      branchCls: WX_KEY[BRANCH_WX_HANZI[col.b]] ?? '',
      star: idx === 2 ? '日主' : tenGodOf(dayStem, col.s),
    }))
    // 八字八字等权计数 → 百分比（每字 12.5%）；最强者取排序后的第一个标 strong
    const count: Record<string, number> = {}
    cols.flatMap((c) => [c.s, c.b]).forEach((ch) => {
      const wx = STEM_WX_HANZI[ch] ?? BRANCH_WX_HANZI[ch]
      if (wx) count[wx] = (count[wx] ?? 0) + 1
    })
    const topWx = [...WX_ORDER].sort((a, b) => (count[b] ?? 0) - (count[a] ?? 0))[0]
    legend = WX_ORDER.map((hanzi) => ({
      key: WX_KEY[hanzi],
      val: (count[hanzi] ?? 0) * 12.5,
      max: 100,
      strong: hanzi === topWx,
    }))
    verdict = '完整结构解读整理中，可查看详情页了解收录进度。'
    basis = `${profile.years} · 出生时刻据史料推定。本盘仅供结构展示，真实盘由 bazi-core 实算。`
    source = '史料出处整理中。'
  }

  return {
    id: profile.slug,
    name: profile.name,
    field: profile.field,
    title: `${profile.name} · 命盘`,
    subtitle: '历史人物的四柱结构，出生时刻据史料推定',
    pillars,
    legend,
    verdict,
    basis,
    source,
  }
}

// 轮播人物顺序（slug 全站统一口径，2026-08-21 拍板）；数据一律由真源派生，本页不内联盘面数值
const CAROUSEL_SLUGS = ['mao-zedong', 'curie', 'an-zhonggen', 'wang-xizhi', 'cai-yuanpei']
const celebrities: Celebrity[] = CAROUSEL_SLUGS.map(buildCarouselItem).filter((c): c is Celebrity => c !== null)

const reviewList = [
  {
    who: '沈 · 杭州',
    date: '2026-07-19',
    tag: '年度会员',
    text: '第 04 章写我容易把「先答应下来」当成解决问题，看到那段停了很久。后面给的做法是先复述对方需求再回复，照着做了三周，确实少了两次返工。',
  },
  {
    who: '李 · 成都',
    date: '2026-07-11',
    tag: '完整报告',
    text: '买之前担心是那种什么都往好处说的东西。结果第 02 章直接写了这类结构常见的失手场景，还标了是从哪个干支、哪个月令看出来的，我能自己核对，这点让我愿意继续用。',
  },
  {
    who: '周 · 南京',
    date: '2026-06-28',
    tag: '年度会员',
    text: '每天早上看一眼今日指引，两分钟。不是「今天别出门」那种话，是提醒我这几天适合收尾、不适合开新摊子。挂着记了一个月，反倒觉得记录本身最有用。',
  },
]

const chapters = [
  { no: '05', title: '事业与价值实现', state: '已读 · 2026-07-22' },
  { no: '06', title: '关系与人际互动', state: '已读 · 2026-07-25' },
  { no: '07', title: '财富与资源管理', state: '读到这里 · 继续', current: true },
  { no: '08', title: '健康与精力管理', state: '10 章全部已解锁' },
]

export function Home() {
  // 轮播状态：当前展示的名人索引 + 是否暂停自动播放
  const [currentIndex, setCurrentIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const total = celebrities.length

  // 切换过渡：'prev' | 'next' | null。is-switching 先淡出，160ms 后换内容并淡入
  // （时长与 .chart-slide 的 .16s 过渡一致）
  const [switching, setSwitching] = useState<'prev' | 'next' | null>(null)
  const switchTimerRef = useRef<number | null>(null)

  // 统一入口的切换函数：过渡进行中忽略重复触发，避免动画抖动
  const goTo = (next: number, direction: 'prev' | 'next') => {
    if (switchTimerRef.current !== null) return
    setSwitching(direction)
    switchTimerRef.current = window.setTimeout(() => {
      setCurrentIndex(((next % total) + total) % total)
      setSwitching(null)
      switchTimerRef.current = null
    }, 160)
  }

  // 卸载时清掉可能还在跑的过渡定时器
  useEffect(() => () => {
    if (switchTimerRef.current !== null) window.clearTimeout(switchTimerRef.current)
  }, [])

  // 自动轮播：未暂停时每 5 秒切下一位；依赖 currentIndex 使每次切换后重新计 5 秒
  useEffect(() => {
    if (paused) return
    const timer = setInterval(() => goTo(currentIndex + 1, 'next'), 5000)
    return () => clearInterval(timer)
  }, [paused, currentIndex, total])

  // 上一张 / 下一张（在列表内循环）
  const goPrev = () => goTo(currentIndex - 1, 'prev')
  const goNext = () => goTo(currentIndex + 1, 'next')

  const current = celebrities[currentIndex]

  // —— 五行环随盘联动 ——
  // 由 legend 百分比拼 conic-gradient，经 --ring-gradient 接进 pages/index.css 的预留机制；
  // 中心摘要取占比最高的五行 + 强弱标注；--ring-ink 让中心字色跟随五行色
  let ringAcc = 0
  const ringStops = current.legend.map((e) => {
    const start = ringAcc
    ringAcc += e.val
    return `var(--${e.key}) ${start}% ${ringAcc}%`
  })
  const ringGradient = `conic-gradient(${ringStops.join(',')})`
  const topElement = current.legend.reduce((a, b) => (b.val > a.val ? b : a))
  const ringSummary = `${EL_NAME[topElement.key]}\n${topElement.strong ? '偏旺' : '偏弱'}`

  // 今日日期与日干支（动态生成，替换旧版写死的示意值）
  const now = new Date()
  const todayLabel = `${now.getFullYear()} 年 ${now.getMonth() + 1} 月 ${now.getDate()} 日`
  const todayGanzhi = ganzhiOfDay(now)

  // 轮播容器的键盘操作：←/→ 在名人间切换（§8 键盘可操作）
  const handleCarouselKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      goPrev()
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      goNext()
    }
  }

  return (
    <div>
      {/* ============ 会员回归条带（会员态示例，原型统一会员演示） ============ */}
      <section className="shell resume-strip" aria-labelledby="resume-title">
        <div className="paper-card resume-card">
          <div className="resume-identity">
            <span className="resume-avatar" aria-hidden="true">林</span>
            <div className="resume-identity-copy">
              <strong id="resume-title">欢迎回来，林遥</strong>
              <p>
                <span data-today-date>{todayLabel}</span>
                <span className="resume-ganzhi" data-today-ganzhi>{todayGanzhi}日</span>
              </p>
            </div>
            <span className="resume-plan">年度会员 · 有效期至 2027-07-24</span>
          </div>
          <div className="resume-links">
            <Link className="resume-link" to="/daily">
              <span className="resume-link-icon"><Icon name="leaf" size={18} /></span>
              <span className="resume-link-copy">
                <strong>今日指引</strong>
                <small>今天的节奏提示已更新，两分钟读完</small>
              </span>
              <span className="resume-link-arrow"><Icon name="arrow" size={14} /></span>
            </Link>
            <Link className="resume-link" to="/chart/demo/report">
              <span className="resume-link-icon"><Icon name="document" size={18} /></span>
              <span className="resume-link-copy">
                <strong>继续读报告</strong>
                <small>停在第 07 章 · 财富与资源管理</small>
                <span className="resume-progress" role="img" aria-label="已读 6 章，共 10 章"><i style={{ width: '60%' }} /></span>
              </span>
              <span className="resume-link-arrow"><Icon name="arrow" size={14} /></span>
            </Link>
            <Link className="resume-link" to="/me">
              <span className="resume-link-icon"><Icon name="check" size={16} /></span>
              <span className="resume-link-copy">
                <strong>连续记录 <span className="streak-num">31</span> 天</strong>
                <small>本月已记录 26 天，在我的空间查看</small>
              </span>
              <span className="resume-link-arrow"><Icon name="arrow" size={14} /></span>
            </Link>
          </div>
        </div>
      </section>

      {/* ============ Hero 区 ============ */}
      <section className="home-hero">
        <img className="decor-bamboo" src="/assets/bamboo.svg" alt="" />
        <img className="decor-mountains" src="/assets/mountains.svg" alt="" />
        {/* 栅格比例：桌面端左 5 / 右 7（xl 断点覆盖 legacy 的 1fr+560px），
            收窄左侧文字列的横向空白、加宽右侧命盘卡，使两侧视觉重量平衡；
            xl 以下仍走 legacy 的单列堆叠，不受影响 */}
        <div className="shell hero-grid content-layer xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div className="hero-copy">
            <h1 className="display-title">
              <span className="title-line-part">看见你的模式，</span>
              <br />
              <span className="title-line-part">理解人生节律</span>
            </h1>
            <p className="hero-lead">知命 Clarity 将传统四柱结构与现代分析方法结合，把复杂的命理结构，转化为清晰、可核对、可执行的人生洞察。</p>
            <div className="hero-actions">
              <Link className="btn btn-primary" to="/chart/new">
                <Icon name="check" size={15} />创建新命盘
              </Link>
              <Link className="btn btn-gold is-member-only" to="/chart/demo">
                <Icon name="document" />打开我的命盘
              </Link>
            </div>
            {/* 辅助数据点：填充左侧留白、平衡右卡重量；三个口径均来自本页既有文案
                （10 章 / 每月 20 次追问见 journey 第 4 步，「本地实算」见下方信任注），不新造数字；
                间距按律三：与按钮组 24、与信任注 24（mb-0 交给 hero-trust 的 mt-24） */}
            <ul className="mt-6 mb-0 flex flex-wrap items-center justify-center md:justify-start gap-x-5 gap-y-2 m-0 p-0 list-none">
              <li className="flex items-baseline gap-1.5">
                <strong className="serif-title text-lg text-green">10 章</strong>
                <span className="text-2xs text-ink-secondary">完整报告逐章解读</span>
              </li>
              <li aria-hidden="true" className="hidden md:block w-px h-4 bg-line" />
              <li className="flex items-baseline gap-1.5">
                <strong className="serif-title text-lg text-green">20 次 / 月</strong>
                <span className="text-2xs text-ink-secondary">AI 追问额度</span>
              </li>
              <li aria-hidden="true" className="hidden md:block w-px h-4 bg-line" />
              <li className="flex items-baseline gap-1.5">
                <strong className="serif-title text-lg text-green">本地实算</strong>
                <span className="text-2xs text-ink-secondary">出生信息不上服务器</span>
              </li>
            </ul>
            <div className="trust-note hero-trust">
              <Icon name="shield" />
              排盘在你的浏览器本地完成，出生信息不上服务器
            </div>
          </div>

          <section className="paper-card chart-card" id="chart" data-celebrity-carousel tabIndex={0} aria-roledescription="carousel" aria-label="名人参考命盘轮播"
            onKeyDown={handleCarouselKeyDown}>
            <div className="section-heading">
              <span className="celebrity-heading-copy">
                <strong className="chart-title" data-celebrity-title>{current.title}</strong>
                <small data-celebrity-subtitle>{current.subtitle}</small>
              </span>
              <span className="celebrity-carousel-tools">
                <span className="chart-status" data-celebrity-status data-short-status="—">名人命盘</span>
                <span className="carousel-controls">
                  <button className="carousel-control" type="button" aria-label="上一位名人命盘" onClick={goPrev}><Icon name="back" size={18} /></button>
                  <button className="carousel-control" type="button" aria-label={paused ? '继续自动轮播' : '暂停自动轮播'} aria-pressed={paused} onClick={() => setPaused((p) => !p)}>{paused ? <Icon name="play" size={18} /> : <Icon name="pause" size={18} />}</button>
                  <button className="carousel-control" type="button" aria-label="下一位名人命盘" onClick={goNext}><Icon name="arrow" size={18} /></button>
                </span>
              </span>
            </div>
            {/* 切人过渡：is-switching 淡出 → 换内容 → 淡入；不设 aria-live——
                自动轮播每 5 秒整块播报对读屏用户是噪音（§8），切换结果由标题/焦点可达 */}
            <div
              className={`chart-slide${switching ? ' is-switching' : ''}`}
              data-celebrity-slide
              style={{ '--slide-direction': switching === 'prev' ? '12px' : '-12px' } as React.CSSProperties}
            >
              <div className="chart-body">
                <div className="four-pillars" data-celebrity-pillars>
                  {current.pillars.map((p, idx) => (
                    <div className={`pillar${idx === 2 ? ' active' : ''}`} key={idx}>
                      <span className="pillar-label">{idx === 0 ? '年柱' : idx === 1 ? '月柱' : idx === 2 ? '日柱' : '时柱'}</span>
                      <span className="pillar-pair"><span className={p.stemCls}>{p.stem}</span><span className={p.branchCls}>{p.branch}</span></span>
                      <span className="pillar-star">{p.star}</span>
                    </div>
                  ))}
                </div>
                <div className="chart-elements">
                  <span className="element-strip-label">五行构成</span>
                  <div className="element-strip">
                    {/* 环形图随盘联动：--ring-gradient 由当前 legend 计算，中心摘要取最强五行 */}
                    <div
                      className="element-ring"
                      data-celebrity-ring
                      role="img"
                      aria-label={`五行构成示意：${ringSummary.replace('\n', '，')}`}
                      data-summary={ringSummary}
                      style={{ '--ring-gradient': ringGradient, '--ring-ink': `var(--${topElement.key})` } as React.CSSProperties}
                    />
                    <ul className="element-legend" data-celebrity-legend>
                      {current.legend.map((e) => (
                        <li className={`element-legend-row${e.strong ? ' is-strongest' : ''} ${e.key}`} key={e.key}>
                          <span className="element-legend-name">{EL_NAME[e.key]}</span>
                          <span className="element-legend-value">{e.val}%</span>
                          <span className="element-legend-meter"><i style={{ width: `${(e.val / e.max) * 100}%` }} /></span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <p className="chart-verdict" data-celebrity-copy>{current.verdict}</p>
                </div>
              </div>
              <div className="chart-footer">
                <span className="carousel-dots" data-celebrity-dots role="group" aria-label="选择名人命盘">
                  {celebrities.map((c, i) => (
                    <button
                      key={c.id}
                      className={`carousel-dot${i === currentIndex ? ' is-active' : ''}`}
                      aria-label={`第 ${i + 1} 位 ${c.name}`}
                      aria-current={i === currentIndex ? 'true' : undefined}
                      onClick={() => setCurrentIndex(i)}
                    />
                  ))}
                </span>
                <Link className="btn btn-small" data-celebrity-link to={`/celebrity/${current.id}`}>
                  查看完整命盘 <Icon name="arrow" size={14} />
                </Link>
              </div>
            </div>
            <details className="chart-basis">
              <summary>五行判断依据与出生数据</summary>
              <div className="chart-basis-body">
                <p>判断依据：天干各自计一分，地支按藏干加权，月令加倍。条形长度呈现结构层次，不是旺衰百分比。</p>
                <p data-celebrity-basis>{current.basis}</p>
                <p data-celebrity-source>{current.source}</p>
              </div>
            </details>
          </section>
        </div>
      </section>

      {/* ============ 一份完整报告是怎么来的 ============ */}
      <section className="shell journey" aria-label="一份完整报告是怎么来的">
        <div className="journey-grid">
          <div className="journey-step"><span className="journey-no">1</span><div><strong>填写出生信息</strong><small>一页填完，约 1 分钟</small></div></div>
          <div className="journey-step"><span className="journey-no">2</span><div><strong>看到你的四柱</strong><small>日主、月令与五行，在本地实时算出</small></div></div>
          <div className="journey-step"><span className="journey-no">3</span><div><strong>阅读完整报告</strong><small>按章节展开，每条结论标注判断依据</small></div></div>
          <Link className="journey-step paid" to="/pricing"><span className="journey-no">4</span><div><strong>解锁完整 10 章报告</strong><small>含 10 章正文、PDF 导出与每月 20 次追问</small></div></Link>
        </div>
      </section>

      {/* ============ 完整报告覆盖的主题 + 学习中心入口 ============ */}
      <section className="shell topic-section">
        <div className="topic-heading">
          <div><h2 className="section-title">完整报告覆盖的主题</h2><p>以下主题同属一份完整报告。「命盘」看结构，「报告」看解读。</p></div>
          <div className="topic-actions">
            <Link className="btn btn-small" to="/chart/demo/report"><Icon name="document" />打开我的报告</Link>
            <Link className="btn btn-primary btn-small" to="/pricing"><LockIcon size={14} />查看价格与权益</Link>
          </div>
        </div>
        <div className="topic-grid">
          <article className="paper-card home-topic"><span className="topic-icon"><Icon name="user" size={26} /></span><div className="topic-body"><h3>自我探索</h3><p>理解你的先天特质、思维模式与内在驱动力。</p><span className="stage-badge">第 01 · 03 章</span></div></article>
          <article className="paper-card home-topic"><span className="topic-icon"><Icon name="heart" size={26} /></span><div className="topic-body"><h3>感情关系</h3><p>看见关系中的互动模式，增进理解与沟通。</p><span className="stage-badge">第 06 章</span></div></article>
          <article className="paper-card home-topic"><span className="topic-icon"><Icon name="briefcase" size={26} /></span><div className="topic-body"><h3>事业方向</h3><p>识别适合的发展路径与节奏，把握关键机遇。</p><span className="stage-badge">第 05 章</span></div></article>
          <article className="paper-card home-topic"><span className="topic-icon"><Icon name="mountain" size={26} /></span><div className="topic-body"><h3>当前阶段</h3><p>洞察人生阶段主题，做出更好的当下选择。</p><span className="stage-badge">第 02 · 09 章</span></div></article>
        </div>
        <Link className="paper-card learning-entry" to="/learn">
          <span className="learning-entry-icon"><Icon name="book" size={28} /></span>
          <span>
            <strong>从基础概念开始理解命盘</strong>
            <p>进入学习中心，了解日主、月令、五行关系，以及我们如何避免把命理简化成性格标签。已读 9 / 24 篇。</p>
          </span>
          <span className="learning-entry-action">进入学习中心 <Icon name="arrow" size={13} /></span>
        </Link>
      </section>

      {/* ============ 信任区 ============ */}
      <section className="shell trust-section" aria-labelledby="trust-title">
        <div className="topic-heading">
          <div><h2 className="section-title" id="trust-title">上线四个月，大家在用它做什么</h2><p>2026-03-18 正式上线，v1.4.2 起支持大运流年时间轴与关系合盘。</p></div>
        </div>
        <div className="trust-grid">
          <article className="paper-card trust-stat"><strong>47.2 万份</strong><span>累计生成命盘</span></article>
          <article className="paper-card trust-stat"><strong>12.8 万</strong><span>注册用户</span></article>
          <article className="paper-card trust-stat"><strong>4 个月</strong><span>自 2026-03-18 稳定运行</span></article>
        </div>
        <div className="review-grid">
          {reviewList.map((r, i) => (
            <article className="paper-card review-card" key={i}>
              <span className="review-mark" aria-hidden="true">「</span>
              <p className="review-quote">{r.text}</p>
              <p className="review-meta">
                <span className="review-who">{r.who}</span>
                <span className="review-date">{r.date}</span>
                <span className="review-tag">{r.tag}</span>
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* ============ 我的完整报告 + 分析方法 ============ */}
      <section className="shell home-bottom">
        <article className="paper-card sample-report">
          <div className="section-heading"><h2 className="section-title">我的完整报告</h2><Link to="/chart/demo/report">继续阅读 <Icon name="arrow" size={13} /></Link></div>
          <div className="sample-content">
            <div className="report-cover">
              <strong>林遥<br />完整报告</strong>
              <small>更新于 2026-07-24</small>
            </div>
            <div className="report-chapters">
              {chapters.map((ch) => (
                <Link className={`report-row${ch.current ? ' is-current' : ''}`} key={ch.no} to="/chart/demo/report">
                  <Icon name={ch.no === '07' ? 'credit-card' : ch.no === '05' ? 'briefcase' : ch.no === '06' ? 'heart' : 'leaf'} />
                  <div><strong>{ch.no} · {ch.title}</strong><small>{ch.state}</small></div>
                  <Icon name="arrow" size={14} />
                </Link>
              ))}
            </div>
          </div>
          <p className="report-progress-line">已读 6 / 10 章<span className="resume-progress" role="img" aria-label="已读 6 章，共 10 章"><i style={{ width: '60%' }} /></span>累计阅读报告 4 份</p>
        </article>

        <article className="paper-card method-panel" id="method">
          <div className="section-heading"><h2 className="section-title">知命 Clarity 的分析方法</h2><Link to="/learn">完整方法说明 <Icon name="arrow" size={13} /></Link></div>
          <div className="method-flow">
            <div className="method-step">
              <div className="method-symbol"><Icon className="method-icon" name="method-structure" /></div>
              <div><strong>排盘与结构解析</strong><p>准确排出四柱，分析日主、月令、十神与藏干。</p></div>
            </div>
            <div className="method-arrow" aria-hidden="true" />
            <div className="method-step">
              <div className="method-symbol"><Icon className="method-icon" name="method-balance" /></div>
              <div><strong>五行生克与平衡</strong><p>评估五行分布与生克制化，判断整体结构层次。</p></div>
            </div>
            <div className="method-arrow" aria-hidden="true" />
            <div className="method-step">
              <div className="method-symbol"><Icon className="method-icon" name="method-guidance" /></div>
              <div><strong>大运流年与建议</strong><p>结合阶段节律，给出可执行的生活与决策建议。</p></div>
            </div>
          </div>
          <div className="method-note">
            <Icon name="shield" />
            <span>分析边界：每条结论都标注它从哪个干支、哪个月令得出，可核对；我们不用盘面推导吉凶与医疗、投资决策。</span>
          </div>
        </article>
      </section>

      {/* ============ 免责声明 ============ */}
      {/* 顶部间距由 home-bottom 的 48 底距提供（律三：模块间隔统一 48），此处只保留页尾留白 */}
      <section className="shell" style={{ marginBottom: 'var(--section-gap)' }}>
        <div className="product-note">
          <Icon name="shield" />
          <span>所有命理内容仅供娱乐参考，不构成医疗、投资、法律或婚恋决策建议。</span>
        </div>
      </section>
    </div>
  )
}