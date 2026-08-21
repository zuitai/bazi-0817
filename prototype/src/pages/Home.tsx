// ============================================================
// 文件作用：首页（1:1 复刻旧项目 index.html 的结构、类名、装饰位）
// 使用方：  路由 /
// 对外暴露：<Home>
// 纪律：    resume-strip / resume-card / home-hero / hero-grid / chart-card / chart-elements / chart-basis / journey / topic-section / home-topic / learning-entry / trust-section / review-card / home-bottom / sample-report / method-flow 全部 1:1 复刻
// 说明：    顶部会员回归条带为「已登录示例」呈现，原型阶段统一会员态，不做访客分支。
//           名人盘面轮播为真实现轮播：用 state 驱动 currentIndex，5 首位各带完整盘面数据联动；
//           自动播放每 5 秒下一张，暂停时停止。盘面为原型示意，非 bazi-core 实算。
// ============================================================

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

// 五行速查：天干/地支字符 → 五行类名（木/火/土/金/水）
const STEM_WUXING: Record<string, string> = {
  甲: 'wood', 乙: 'wood', 丙: 'fire', 丁: 'fire', 戊: 'earth', 己: 'earth', 庚: 'metal', 辛: 'metal', 壬: 'water', 癸: 'water',
}
const BRANCH_WUXING: Record<string, string> = {
  寅: 'wood', 卯: 'wood', 子: 'water', 亥: 'water', 巳: 'fire', 午: 'fire', 辰: 'earth', 戌: 'earth', 丑: 'earth', 未: 'earth', 申: 'metal', 酉: 'metal',
}

// 单柱（年/月/日/时）示意数据：天干 + 地支 + 各自五行色名 + 十神
interface CelePillar {
  stem: string
  branch: string
  stemCls: string
  branchCls: string
  star: string
}

// 一位名人的完整盘面示意数据：四柱 + 五行构成 + 结论 + 依据 + 出处 + 跳转
interface Celebrity {
  id: string
  name: string
  field: string
  title: string
  subtitle: string
  pillars: [CelePillar, CelePillar, CelePillar, CelePillar]
  legend: { key: string; val: number; max: number; strong?: boolean }[]
  verdict: string
  basis: string
  source: string
}

// 五行汉字转类名（legend.key → 汉字）
const EL_NAME: Record<string, string> = { wood: '木', fire: '火', earth: '土', metal: '金', water: '水' }

// 5 位名人盘面示意数据（原型 mock，出生时刻据史料推定；结构仅作展示）
const celebrities: Celebrity[] = [
  {
    id: 'mao-zedong',
    name: '毛泽东',
    field: '政治',
    title: '毛泽东 · 命盘',
    subtitle: '历史人物的四柱结构，出生时刻据史料推定',
    pillars: [
      { stem: '癸', branch: '酉', stemCls: 'water', branchCls: 'metal', star: '偏印' },
      { stem: '壬', branch: '戌', stemCls: 'water', branchCls: 'earth', star: '正印' },
      { stem: '丁', branch: '未', stemCls: 'fire', branchCls: 'earth', star: '日主' },
      { stem: '壬', branch: '寅', stemCls: 'water', branchCls: 'wood', star: '正印' },
    ],
    legend: [
      { key: 'wood', val: 18, max: 22 },
      { key: 'fire', val: 22, max: 22, strong: true },
      { key: 'earth', val: 22, max: 22, strong: true },
      { key: 'metal', val: 16, max: 22 },
      { key: 'water', val: 12, max: 22 },
    ],
    verdict: '印星成势，吸收多于输出；火土得用，把握住表达节奏是这一生的功课。',
    basis: '1893-12-26 · 出生时刻据史料推定为辰时（07:00–09:00）。本盘仅作结构展示，真实工程由 bazi-core 在浏览器本地实算。',
    source: '史料出处：《毛泽东年谱（1893-1949）》中央文献出版社，2013。',
  },
  {
    id: 'curie',
    name: '居里夫人',
    field: '科学',
    title: '居里夫人 · 命盘',
    subtitle: '历史人物的四柱结构，出生时刻据史料推定',
    pillars: [
      { stem: '丁', branch: '亥', stemCls: 'fire', branchCls: 'water', star: '正印' },
      { stem: '辛', branch: '午', stemCls: 'metal', branchCls: 'fire', star: '食神' },
      { stem: '癸', branch: '午', stemCls: 'water', branchCls: 'fire', star: '日主' },
      { stem: '甲', branch: '寅', stemCls: 'wood', branchCls: 'wood', star: '伤官' },
    ],
    legend: [
      { key: 'wood', val: 20, max: 22 },
      { key: 'fire', val: 16, max: 22 },
      { key: 'earth', val: 8, max: 22 },
      { key: 'metal', val: 14, max: 22 },
      { key: 'water', val: 22, max: 22, strong: true },
    ],
    verdict: '水火相激，日主得印比生扶；食神伤官透出，把好奇与专注转化为一项又一项发现。',
    basis: '1867-11-07 · 出生时刻推断为寅时（03:00–05:00）。本盘仅供结构展示，真实盘由 bazi 实算。',
    source: '史料出处：居里夫人自传及波兰政府出生档案，结构示意。',
  },
  {
    id: 'aang-sang',
    name: '安重根',
    field: '义士',
    title: '安重根 · 命盘',
    subtitle: '历史人物的四柱结构，出生时刻据史料推定',
    pillars: [
      { stem: '己', branch: '卯', stemCls: 'earth', branchCls: 'wood', star: '七杀' },
      { stem: '甲', branch: '戌', stemCls: 'wood', branchCls: 'earth', star: '正官' },
      { stem: '庚', branch: '寅', stemCls: 'metal', branchCls: 'wood', star: '日主' },
      { stem: '丙', branch: '子', stemCls: 'fire', branchCls: 'water', star: '七杀' },
    ],
    legend: [
      { key: 'wood', val: 21, max: 22, strong: true },
      { key: 'fire', val: 12, max: 22 },
      { key: 'earth', val: 10, max: 22 },
      { key: 'metal', val: 18, max: 22 },
      { key: 'water', val: 14, max: 22 },
    ],
    verdict: '木气得势，义气与决断并见；七杀贴身制服，大事上认得清、放得下。',
    basis: '1879-09-02 · 出生时刻推定为申时（15:00–17:00）。本盘仅供结构展示，非实算。',
    source: '《安重根传记》韩国独立纪念馆档案，结构示意。',
  },
  {
    id: 'wang-xizhi',
    name: '王羲之',
    field: '书法',
    title: '王羲之 · 命盘',
    subtitle: '历史人物的四柱结构，出生时刻据史料推定',
    pillars: [
      { stem: '癸', branch: '酉', stemCls: 'water', branchCls: 'metal', star: '比肩' },
      { stem: '壬', branch: '戌', stemCls: 'water', branchCls: 'earth', star: '正印' },
      { stem: '丁', branch: '未', stemCls: 'fire', branchCls: 'earth', star: '日主' },
      { stem: '甲', branch: '寅', stemCls: 'wood', branchCls: 'wood', star: '正印' },
    ],
    legend: [
      { key: 'wood', val: 20, max: 22 },
      { key: 'fire', val: 18, max: 22 },
      { key: 'earth', val: 16, max: 22 },
      { key: 'metal', val: 22, max: 22, strong: true },
      { key: 'water', val: 14, max: 22 },
    ],
    verdict: '金印得势，规矩严谨一丝不苟；火土生扶，气韵贯通，笔墨自成一家。',
    basis: '303-11-09 · 出生时刻据史料推定，仅供结构展示。',
    source: '《晋书·王羲之传》与琅琊王氏家谱，结构示意。',
  },
  {
    id: 'tsai-chin',
    name: '蔡元培',
    field: '教育',
    title: '蔡元培 · 命盘',
    subtitle: '历史人物的四柱结构，出生时刻据史料推定',
    pillars: [
      { stem: '丁', branch: '未', stemCls: 'fire', branchCls: 'earth', star: '偏印' },
      { stem: '丙', branch: '午', stemCls: 'fire', branchCls: 'fire', star: '正印' },
      { stem: '壬', branch: '申', stemCls: 'water', branchCls: 'metal', star: '日主' },
      { stem: '戊', branch: '辰', stemCls: 'earth', branchCls: 'earth', star: '七杀' },
    ],
    legend: [
      { key: 'wood', val: 10, max: 22 },
      { key: 'fire', val: 22, max: 22, strong: true },
      { key: 'earth', val: 20, max: 22 },
      { key: 'metal', val: 12, max: 22 },
      { key: 'water', val: 16, max: 22 },
    ],
    verdict: '印星高透，兼容并包的开阔气象；七杀在侧，敢于在变革里坚持教育的方向。',
    basis: '1868-01-11 · 出生时刻据史料推定，仅供结构展示。',
    source: '《蔡元培年谱》商务印书馆，结构示意。',
  },
]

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

  // 自动轮播：未暂停时每 5 秒切下一位；卸载时清理定时器
  useEffect(() => {
    if (paused) return
    const timer = setInterval(() => setCurrentIndex((i) => (i + 1) % total), 5000)
    return () => clearInterval(timer)
  }, [paused, total])

  const current = celebrities[currentIndex]

  // 上一张 / 下一张（在列表内循环）
  const goPrev = () => setCurrentIndex((i) => (i - 1 + total) % total)
  const goNext = () => setCurrentIndex((i) => (i + 1) % total)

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
                <span data-today-date>2026 年 7 月 26 日</span>
                <span className="resume-ganzhi" data-today-ganzhi>辛丑日</span>
              </p>
            </div>
            <span className="resume-plan">年度会员 · 有效期至 2027-07-24</span>
          </div>
          <div className="resume-links">
            <Link className="resume-link" to="/daily">
              <span className="resume-link-icon"><span aria-hidden="true">🌿</span></span>
              <span className="resume-link-copy">
                <strong>今日指引</strong>
                <small>今天的节奏提示已更新，两分钟读完</small>
              </span>
              <span className="resume-link-arrow" aria-hidden="true">›</span>
            </Link>
            <Link className="resume-link" to="/chart/demo/report">
              <span className="resume-link-icon"><span aria-hidden="true">📄</span></span>
              <span className="resume-link-copy">
                <strong>继续读报告</strong>
                <small>停在第 07 章 · 财富与资源管理</small>
                <span className="resume-progress" role="img" aria-label="已读 6 章，共 10 章"><i style={{ width: '60%' }} /></span>
              </span>
              <span className="resume-link-arrow" aria-hidden="true">›</span>
            </Link>
            <Link className="resume-link" to="/me">
              <span className="resume-link-icon"><span aria-hidden="true">✓</span></span>
              <span className="resume-link-copy">
                <strong>连续 31 天</strong>
                <small>本月已记录 26 天，在我的空间查看</small>
              </span>
              <span className="resume-link-arrow" aria-hidden="true">›</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ============ Hero 区 ============ */}
      <section className="home-hero">
        <img className="decor-bamboo" src="/assets/bamboo.svg" alt="" />
        <img className="decor-mountains" src="/assets/mountains.svg" alt="" />
        <div className="shell hero-grid content-layer">
          <div className="hero-copy">
            <h1 className="display-title">
              <span className="title-line-part">看见你的模式，</span>
              <br />
              <span className="title-line-part">理解人生节律</span>
            </h1>
            <p className="hero-lead">知命 Clarity 将传统四柱结构与现代分析方法结合，把复杂的命理结构，转化为清晰、可核对、可执行的人生洞察。</p>
            <div className="hero-actions">
              <Link className="btn btn-primary" to="/chart/new">
                <span aria-hidden="true">✓</span>创建新命盘
              </Link>
              <Link className="btn btn-gold is-member-only" to="/chart/demo">
                <span aria-hidden="true">📄</span>打开我的命盘
              </Link>
            </div>
            <div className="trust-note hero-trust">
              <span className="icon" aria-hidden="true">🛡</span>
              排盘在你的浏览器本地完成，出生信息不上服务器
            </div>
          </div>

          <section className="paper-card chart-card" id="chart" data-celebrity-carousel tabIndex={0} aria-roledescription="carousel" aria-label="名人参考命盘轮播">
            <div className="section-heading">
              <span className="celebrity-heading-copy">
                <strong className="chart-title" data-celebrity-title>{current.title}</strong>
                <small data-celebrity-subtitle>{current.subtitle}</small>
              </span>
              <span className="celebrity-carousel-tools">
                <span className="chart-status" data-celebrity-status data-short-status="—">名人命盘</span>
                <span className="carousel-controls">
                  <button className="carousel-control" type="button" aria-label="上一位名人命盘" onClick={goPrev}>‹</button>
                  <button className="carousel-control" type="button" aria-label={paused ? '继续自动轮播' : '暂停自动轮播'} aria-pressed={paused} onClick={() => setPaused((p) => !p)}>{paused ? '▶' : 'Ⅱ'}</button>
                  <button className="carousel-control" type="button" aria-label="下一位名人命盘" onClick={goNext}>›</button>
                </span>
              </span>
            </div>
            <div className="chart-slide" data-celebrity-slide aria-live="polite">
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
                    <div className="element-ring" data-celebrity-ring role="img" data-summary={`木\n偏弱`} style={{ background: 'conic-gradient(var(--wood) 0 28%, var(--fire) 28% 50%, var(--earth) 50% 72%, var(--metal) 72% 88%, var(--water) 88% 100%)' }} />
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
                  查看完整命盘 <span aria-hidden="true">›</span>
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
            <Link className="btn btn-small" to="/chart/demo/report"><span aria-hidden="true">📄</span>打开我的报告</Link>
            <Link className="btn btn-primary btn-small" to="/pricing"><span aria-hidden="true">🔒</span>查看价格与权益</Link>
          </div>
        </div>
        <div className="topic-grid">
          <article className="paper-card home-topic"><span className="topic-icon" aria-hidden="true">👤</span><div className="topic-body"><h3>自我探索</h3><p>理解你的先天特质、思维模式与内在驱动力。</p><span className="stage-badge">第 01 · 03 章</span></div></article>
          <article className="paper-card home-topic"><span className="topic-icon" aria-hidden="true">❤</span><div className="topic-body"><h3>感情关系</h3><p>看见关系中的互动模式，增进理解与沟通。</p><span className="stage-badge">第 06 章</span></div></article>
          <article className="paper-card home-topic"><span className="topic-icon" aria-hidden="true">💼</span><div className="topic-body"><h3>事业方向</h3><p>识别适合的发展路径与节奏，把握关键机遇。</p><span className="stage-badge">第 05 章</span></div></article>
          <article className="paper-card home-topic"><span className="topic-icon" aria-hidden="true">⛰</span><div className="topic-body"><h3>当前阶段</h3><p>洞察人生阶段主题，做出更好的当下选择。</p><span className="stage-badge">第 02 · 09 章</span></div></article>
        </div>
        <Link className="paper-card learning-entry" to="/learn">
          <span className="learning-entry-icon"><span aria-hidden="true">📖</span></span>
          <span>
            <strong>从基础概念开始理解命盘</strong>
            <p>进入学习中心，了解日主、月令、五行关系，以及我们如何避免把命理简化成性格标签。已读 9 / 24 篇。</p>
          </span>
          <span className="learning-entry-action">进入学习中心 <span aria-hidden="true">›</span></span>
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
          <div className="section-heading"><h2 className="section-title">我的完整报告</h2><Link to="/chart/demo/report">继续阅读 <span aria-hidden="true">›</span></Link></div>
          <div className="sample-content">
            <div className="report-cover">
              <strong>林遥<br />完整报告</strong>
              <small>更新于 2026-07-24</small>
            </div>
            <div className="report-chapters">
              {chapters.map((ch) => (
                <Link className={`report-row${ch.current ? ' is-current' : ''}`} key={ch.no} to="/chart/demo/report">
                  <span className="icon" aria-hidden="true">{ch.no === '07' ? '💳' : ch.no === '05' ? '💼' : ch.no === '06' ? '❤' : '🌿'}</span>
                  <div><strong>{ch.no} · {ch.title}</strong><small>{ch.state}</small></div>
                  <span className="icon" aria-hidden="true">›</span>
                </Link>
              ))}
            </div>
          </div>
          <p className="report-progress-line">已读 6 / 10 章<span className="resume-progress" role="img" aria-label="已读 6 章，共 10 章"><i style={{ width: '60%' }} /></span>累计阅读报告 4 份</p>
        </article>

        <article className="paper-card method-panel" id="method">
          <div className="section-heading"><h2 className="section-title">知命 Clarity 的分析方法</h2><Link to="/learn">完整方法说明 <span aria-hidden="true">›</span></Link></div>
          <div className="method-flow">
            <div className="method-step">
              <div className="method-symbol"><span className="method-icon" aria-hidden="true">▤</span></div>
              <div><strong>排盘与结构解析</strong><p>准确排出四柱，分析日主、月令、十神与藏干。</p></div>
            </div>
            <div className="method-arrow" aria-hidden="true" />
            <div className="method-step">
              <div className="method-symbol"><span className="method-icon" aria-hidden="true">⚖</span></div>
              <div><strong>五行生克与平衡</strong><p>评估五行分布与生克制化，判断整体结构层次。</p></div>
            </div>
            <div className="method-arrow" aria-hidden="true" />
            <div className="method-step">
              <div className="method-symbol"><span className="method-icon" aria-hidden="true">☀</span></div>
              <div><strong>大运流年与建议</strong><p>结合阶段节律，给出可执行的生活与决策建议。</p></div>
            </div>
          </div>
          <div className="method-note">
            <span className="icon" aria-hidden="true">🛡</span>
            <span>分析边界：每条结论都标注它从哪个干支、哪个月令得出，可核对；我们不用盘面推导吉凶与医疗、投资决策。</span>
          </div>
        </article>
      </section>

      {/* ============ 免责声明 ============ */}
      <section className="shell" style={{ marginTop: 'var(--section-gap)', marginBottom: 'var(--section-gap)' }}>
        <div className="product-note">
          <span className="icon" aria-hidden="true">🛡</span>
          <span>所有命理内容仅供娱乐参考，不构成医疗、投资、法律或婚恋决策建议。</span>
        </div>
      </section>
    </div>
  )
}