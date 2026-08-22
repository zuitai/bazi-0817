// ============================================================
// 文件作用：学习中心列表页（1:1 复刻旧项目 learn.html 的结构）
// 使用方：  路由 /learn；同时导出供 LearnDetail 与列表页共用的「文章真源 + 收藏/已读集」
// 对外暴露：<LearnList>；learnArticles / learnReadSet / learnFavSet / toggleRead / toggleFav / levelLabel
// 纪律：    learning-page / learning-hero / learning-progress / learning-week / learning-toolbar / learning-section / learning-recos / learning-grid / learning-card / learning-topic / learning-note 全部 1:1 复刻
// 数据真源：以本页渲染内容为唯一真源（mocks/learn.ts 的 slug 全集与本页不一致，接入与否是待老板确认的方向问题，暂不接入）
// ============================================================

import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from '../../components/ui/Toast'
import { Icon } from '../../components/ui/Icon'

/** 文章统一元数据结构：列表卡与详情页共用一个来源，避免两处字段打架 */
export interface LearnItem {
  slug: string
  title: string
  cat: string
  level: 'beginner' | 'intermediate' | 'advanced'
  minutes: number
  summary: string
  /** 阅读状态位 - 标 true 表示首次就绪时默认"已读"，作为进度/已读标记的初值；缺省 = 未读 */
  read?: boolean
  /** 阅读进度百分比（0-100）：标了且未到 100 的那篇会作为「继续阅读」卡的目标，由真源推导 */
  progress?: number
}

/** 学习文章唯一真源（含原有全部正文摘要与字段，原样保留不删内容） */
export const learnArticles: LearnItem[] = [
  { slug: 'tiangan-dizhi', title: '天干地支基础', cat: '入门', level: 'beginner', minutes: 8, summary: '十天干与十二地支，五行阴阳与排列规则。', read: true },
  { slug: 'shishen', title: '十神快速对照', cat: '十神', level: 'beginner', minutes: 6, summary: '比肩、劫财、食神、伤官、偏财、正财、七杀、正官、偏印、正印——看一遍就能查到。', read: true },
  { slug: 'wuxing-shengke', title: '五行生克与日主强弱', cat: '五行', level: 'beginner', minutes: 10, summary: '五行相生相克的循环图与日主强弱的判断入口。' },
  // day-master 标了 38% 阅读进度：不再同时标 read（否则「继续阅读 38%」与列表已读✓自相矛盾）
  { slug: 'day-master', title: '八字中的日主是什么', cat: '日主', level: 'intermediate', minutes: 12, summary: '日主只表示分析从哪个天干开始，不等于固定性格；我们如何用它。', progress: 38 },
  { slug: 'yong-shen', title: '喜用神流派：扶抑/调候/综合', cat: '喜用神', level: 'intermediate', minutes: 14, summary: '三种流派的判断起点与差异；为什么我们不在产品里替你定。' },
  { slug: 'luck-pillar', title: '大运与流年的结构差异', cat: '大运', level: 'intermediate', minutes: 9, summary: '大运是大背景，流年是当下事件；不要把两者混为一谈。', read: true },
  { slug: 'true-solar', title: '真太阳时怎么校正时柱', cat: '排盘规则', level: 'advanced', minutes: 11, summary: '为什么同一时刻在长沙与在哈尔滨，时柱可能不一样。' },
  { slug: 'zi-shi-rule', title: '子时换日：夜子时与传统古法', cat: '排盘规则', level: 'advanced', minutes: 8, summary: '23:00-24:00 该算当天还是次日？我们默认是次日。' },
  { slug: 'gan-zhi-pair', title: '60 组干支速记表', cat: '速记', level: 'intermediate', minutes: 5, summary: '六十甲子纳音、五行强弱与组合速查。' },
  { slug: 'pillar-structure', title: '四柱结构总览：怎么排、怎么看', cat: '结构', level: 'intermediate', minutes: 15, summary: '年月日时四柱的层次关系；藏干与十神的展开路径。', read: true },
]

const categories = ['全部', '入门', '十神', '五行', '日主', '喜用神', '大运', '排盘规则', '速记', '结构']
const levels: Array<LearnItem['level'] | '全部'> = ['全部', 'beginner', 'intermediate', 'advanced']

/** 难度值 → 中文展示名 */
export function levelLabel(l: LearnItem['level']) {
  return l === 'beginner' ? '入门' : l === 'intermediate' ? '进阶' : '高级'
}

/** 模块级共享的"已读"集合：供列表页与详情页在路由切换间保留，并把初始 read:true 载入 */
export const learnReadSet = new Set<string>(learnArticles.filter((a) => a.read).map((a) => a.slug))
/** 模块级共享的"收藏"集合：跨页保留，微真实数据（原型不落库） */
export const learnFavSet = new Set<string>()

/** 切换已读状态（写共享集合并勾选刷新；作"已读本节"的切换入口） */
export function toggleRead(slug: string) {
  if (learnReadSet.has(slug)) learnReadSet.delete(slug)
  else learnReadSet.add(slug)
}
/** 切换收藏状态：写共享集合并返回"现在是否已收藏"，供调用方决定 toast 文案 */
export function toggleFav(slug: string): boolean {
  const now = !learnFavSet.has(slug)
  if (now) learnFavSet.add(slug)
  else learnFavSet.delete(slug)
  return now
}

/** 列表页三组归档的派生配置：保留原组头文案，组内按分类过滤；
    匹配规则必须覆盖全部分类（五行归入门组、大运归排盘规则组），否则该篇永不渲染但计数却包含它 */
const topicGroups = [
  { key: '入门', title: '入门 · 从基础概念开始', match: (a: LearnItem) => a.cat === '入门' || a.cat === '五行' },
  { key: '十神', title: '十神 · 把人际关系讲清楚', match: (a: LearnItem) => a.cat === '十神' || a.cat === '日主' || a.cat === '喜用神' },
  { key: '排盘规则', title: '排盘规则 · 让结果可核对', match: (a: LearnItem) => a.cat === '排盘规则' || a.cat === '速记' || a.cat === '结构' || a.cat === '大运' },
]

export function LearnList() {
  // 模块级共享集（learnReadSet / learnFavSet）是唯一真源；这里的 tick 仅用于驱动重渲染，
  // 详情页改过共享集后回到列表页，二次挂载时也会从模块集重新读取，进度/收藏随之刷新
  const [readTick, setReadTick] = useState(0)
  const [favTick, setFavTick] = useState(0)
  const [query, setQuery] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)
  // 多选筛选集合（空 = 不筛该维度，即"全部"）
  const [catSel, setCatSel] = useState<Set<string>>(new Set())
  const [levelSel, setLevelSel] = useState<Set<LearnItem['level']>>(new Set())

  // —— 进度真数据：已读数 / 总数 / 百分比 / 累计时长，全部由真源算出，不写死 ——
  void readTick
  void favTick
  const total = learnArticles.length
  const readCount = learnArticles.filter((a) => learnReadSet.has(a.slug)).length
  const percent = total === 0 ? 0 : Math.round((readCount / total) * 100)
  const readMinutes = learnArticles.filter((a) => learnReadSet.has(a.slug)).reduce((s, a) => s + a.minutes, 0)

  // ——「继续阅读」目标由真源推导：优先取标了进度且未读完的一篇；否则取第一篇未读 ——
  const continueTarget = (() => {
    const inProgress = learnArticles.find((a) => typeof a.progress === 'number' && a.progress > 0 && a.progress < 100)
    if (inProgress) return inProgress
    return learnArticles.find((a) => !learnReadSet.has(a.slug)) ?? learnArticles[0]
  })()
  const continueNo = String(learnArticles.findIndex((a) => a.slug === continueTarget.slug) + 1).padStart(2, '0')
  const continueProgress = continueTarget.progress ?? (learnReadSet.has(continueTarget.slug) ? 100 : 0)

  /** 按 slug 取真源时长（推荐位不再硬编码「6 分钟」） */
  const minutesOf = (slug: string) => learnArticles.find((a) => a.slug === slug)?.minutes ?? 0

  // —— 搜索 + 筛选组合过滤（标题 / 摘要 / 分类 / 难度）——
  const kw = query.trim().toLowerCase()
  const visible = learnArticles.filter((a) => {
    if (catSel.size > 0 && !catSel.has(a.cat)) return false
    if (levelSel.size > 0 && !levelSel.has(a.level)) return false
    if (!kw) return true
    return `${a.title} ${a.summary} ${a.cat} ${levelLabel(a.level)}`.toLowerCase().includes(kw)
  })
  const visibleKeys = new Set(visible.map((a) => a.slug))
  const hasFilter = catSel.size > 0 || levelSel.size > 0 || kw.length > 0

  /** 切换分类筛选（多选；点"全部"清空该维度） */
  const toggleCat = (v: string) =>
    setCatSel((prev) => {
      if (v === '全部') return new Set()
      const next = new Set(prev)
      if (next.has(v)) next.delete(v)
      else next.add(v)
      return next
    })
  /** 切换难度筛选（多选；点"全部"清空该维度） */
  const toggleLevel = (v: LearnItem['level'] | '全部') =>
    setLevelSel((prev) => {
      if (v === '全部') return new Set()
      const next = new Set(prev)
      if (next.has(v)) next.delete(v)
      else next.add(v)
      return next
    })
  /** 清空搜索与筛选，把焦点归还搜索框 */
  const clearFilter = () => {
    setQuery('')
    setCatSel(new Set())
    setLevelSel(new Set())
    searchRef.current?.focus()
  }

  /** 点击卡片收藏：切换收藏并 toast；从收藏区移除当前项也走这里 */
  const onClickFav = (a: LearnItem) => {
    const now = toggleFav(a.slug)
    setFavTick((t) => t + 1)
    toast[now ? 'success' : 'info'](now ? `已收藏《${a.title}》` : `已取消收藏《${a.title}》`)
  }

  return (
    <main className="learning-page" data-learning-hub>
      <img className="decor-bamboo" src="/assets/bamboo.svg" alt="" />
      <img className="decor-mountains" src="/assets/mountains.svg" alt="" />
      <div className="desktop-shell learning-shell">
        <section className="paper-card learning-hero" aria-labelledby="learning-title">
          <div className="learning-hero-copy">
            <span className="learning-kicker"><Icon name="book" />知命学习中心</span>
            <h1 id="learning-title">从概念开始，逐步读懂命盘</h1>
            <p>共 {learnArticles.length} 篇文章分为 {topicGroups.length} 个专题：先把四柱与五行的坐标系搭起来，再进入十天干、十二地支与十神关系，最后是大运流年与常见题型。每篇都标明难度、所需时间与分析边界。</p>
            <div className="learning-hero-points">
              <span><Icon name="check" size={14} />方法论团队审核</span>
              <span><Icon name="shield" size={14} />不做确定性断言</span>
              <span><Icon name="document" size={14} />阅读位置自动记录</span>
            </div>
          </div>
<div className="learning-progress" aria-labelledby="learning-progress-title">
              <h2 id="learning-progress-title">我的学习进度</h2>
              <div className="learning-progress-track" role="progressbar" aria-labelledby="learning-progress-title" aria-valuemin={0} aria-valuemax={total} aria-valuenow={readCount}>
                <span id="learning-progress-bar" style={{ width: `${percent}%` }} />
              </div>
              <div className="learning-progress-stats">
                <div><strong id="learning-stat-read">{readCount} / {total}</strong><small id="learning-stat-percent">已完成 {percent}%</small></div>
                <div><strong id="learning-stat-minutes">{readMinutes} 分钟</strong><small>累计学习时长</small></div>
                <div><strong id="learning-stat-streak">6 天</strong><small>连续学习（示意）</small></div>
              </div>
            <div className="learning-week-wrap">
              <p className="learning-week-title">本周学习热力（示意）</p>
              <div className="learning-week" id="learning-week" role="img" aria-label="本周每日学习时长分布（示意数据）">
                {[42, 18, 64, 31, 12, 56, 38].map((h, i) => (
                  <div className={`learning-week-day${h === 0 ? ' is-blank' : ''}`} key={i}>
                    <div className="learning-week-bar" style={{ height: `${h}%` }} />
                    <span className="learning-week-label">{['一', '二', '三', '四', '五', '六', '日'][i]}</span>
                  </div>
                ))}
              </div>
              <p className="learning-week-note" id="learning-week-note">示意数据：本周已学 4 小时 21 分，比上周多 1 小时。</p>
            </div>
          </div>
        </section>

        <section className="learning-section is-lead" aria-labelledby="continue-title">
          <div className="learning-section-head">
            <div>
              <h2 id="continue-title">继续学习</h2>
              <p>从上次停下的段落接着读。</p>
            </div>
          </div>
          <div className="paper-card learning-continue" id="learning-continue">
            <div className="learning-continue-body">
              {/* 节号 / 时长 / 进度全部由真源推导，不再出现「第 04 节 vs 第 02 节」式的自相矛盾 */}
              <p className="learning-continue-kicker">继续阅读 · 第 {continueNo} 节</p>
              <h3><Link to={`/learn/${continueTarget.slug}`}>{continueTarget.title}</Link></h3>
              <p>第 {continueNo} 节 · 已读 {continueProgress}% · 本节 {continueTarget.minutes} 分钟</p>
              <p className="learning-continue-time">上次阅读：2026-07-23 21:08（示意）</p>
            </div>
            <div className="learning-continue-side">
              <div className="learning-continue-meter"><span style={{ width: `${continueProgress}%` }} /></div>
              <Link className="btn btn-primary" to={`/learn/${continueTarget.slug}`}>继续阅读 <Icon name="arrow" size={15} /></Link>
            </div>
          </div>
        </section>

        <section className="learning-section" aria-labelledby="reco-title">
          <div className="learning-section-head">
            <div>
              <h2 id="reco-title">为你推荐</h2>
              <p>依据你命盘里的日主、月令与当前大运挑选，推荐理由一并写出来，方便你自己核对。</p>
            </div>
          </div>
          <div className="learning-recos" id="learning-recommendations">
            {[
              { reason: '日主乙木生于申月 → 印重身弱', title: '十神快速对照', slug: 'shishen' },
              { reason: '当前大运乙酉（23-32 岁） → 比肩帮身', title: '大运与流年的结构差异', slug: 'luck-pillar' },
              { reason: '火占比仅 1.6% → 输出通道偏薄', title: '天干地支基础', slug: 'tiangan-dizhi' },
            ].map((r) => (
              <article className="learning-reco" key={r.slug}>
                <p className="learning-reco-reason"><Icon name="star-filled" size={13} />{r.reason}</p>
                <Link to={`/learn/${r.slug}`} className="learning-card">
                  <div className="learning-card-topline">
                    <span className="learning-category">为你推荐</span>
                    {/* 时长按 slug 从真源取值 */}
                    <span>{minutesOf(r.slug)} 分钟</span>
                  </div>
                  <span className="learning-card-title">{r.title}</span>
                  <span className="learning-card-summary">匹配你盘面里的一项结构事实。</span>
                  <div className="learning-card-foot">阅读 <Icon name="arrow" size={13} /></div>
                </Link>
              </article>
            ))}
          </div>
        </section>

        <section className="learning-section" aria-labelledby="all-learning-title">
          <div className="learning-section-head">
            <div>
              <h2 id="all-learning-title">全部内容</h2>
              <p>按专题分组，已读的文章带标记。搜索与筛选可以叠加使用。</p>
            </div>
          </div>
          <div className="learning-toolbar">
            <div className="learning-search-panel" role="search">
              <label htmlFor="learning-search">搜索学习内容</label>
              <div className="learning-search-shell">
                <Icon name="search" size={15} />
                <input
                  id="learning-search"
                  type="search"
                  autoComplete="off"
                  placeholder="搜索标题、摘要或分类，如「十神」「排盘」……"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  ref={searchRef}
                />
              </div>
            </div>
            <div className="learning-filter-groups">
              <div className="learning-filter-row">
                <span className="learning-filter-label" aria-hidden="true">专题</span>
                <div className="learning-categories" id="learning-topic-filters" role="group" aria-label="按专题筛选">
                  {categories.map((c) => (
                    <button
                      key={c}
                      className="learning-filter"
                      type="button"
                      aria-pressed={c === '全部' ? catSel.size === 0 : catSel.has(c)}
                      onClick={() => toggleCat(c)}
                    >{c}</button>
                  ))}
                </div>
              </div>
              <div className="learning-filter-row">
                <span className="learning-filter-label" aria-hidden="true">难度</span>
                <div className="learning-categories" id="learning-level-filters" role="group" aria-label="按难度筛选">
                  {levels.map((l) => (
                    <button
                      key={l}
                      className="learning-filter"
                      type="button"
                      aria-pressed={l === '全部' ? levelSel.size === 0 : levelSel.has(l)}
                      onClick={() => toggleLevel(l)}
                    >{l === '全部' ? '全部' : levelLabel(l)}</button>
                  ))}
                </div>
              </div>
            </div>
            <div className="learning-results-meta">
              <span id="learning-results-count" role="status" aria-live="polite">共 {total} 篇 · 当前显示 {visible.length} 篇</span>
              <button className="learning-clear" id="learning-clear" type="button" hidden={!hasFilter} onClick={clearFilter}>清除筛选</button>
            </div>
          </div>
          <div id="learning-groups">
            {topicGroups.map((g) => {
              const group = visible.filter((a) => visibleKeys.has(a.slug) && g.match(a))
              if (group.length === 0) return null
              const groupMin = group.reduce((s, a) => s + a.minutes, 0)
              return (
                <section className="learning-topic" key={g.key}>
                  <header className="learning-topic-head">
                    <h3>{g.title}</h3>
                    <span className="learning-topic-count">{group.length} 篇 · {groupMin} 分钟</span>
                  </header>
                  <div className="learning-grid">
                    {group.map((a) => (
                      // 收藏星按钮不能嵌在 Link（a）内：外面包一层定位容器，星钮浮在卡片右上角
                      <div key={a.slug} className="learning-card-cell">
                        <Link to={`/learn/${a.slug}`} className={`learning-card${learnReadSet.has(a.slug) ? ' is-read' : ''}`}>
                          <div className="learning-card-topline">
                            <span className="learning-category">{a.cat}</span>
                            <span>{a.minutes} 分钟</span>
                          </div>
                          <span className="learning-card-title">{a.title}</span>
                          <span className="learning-card-summary">{a.summary}</span>
                          <div className="learning-card-foot">{learnReadSet.has(a.slug) ? <span className="learning-read-flag"><Icon name="check" size={12} />已读</span> : null}<span>阅读 <Icon name="arrow" size={13} /></span></div>
                        </Link>
                        <button
                          className="learning-fav learning-fav-float"
                          type="button"
                          aria-pressed={learnFavSet.has(a.slug)}
                          aria-label={learnFavSet.has(a.slug) ? `取消收藏 ${a.title}` : `收藏 ${a.title}`}
                          onClick={() => onClickFav(a)}
                        >{learnFavSet.has(a.slug) ? <Icon name="star-filled" size={16} /> : <Icon name="star" size={16} />}</button>
                      </div>
                    ))}
                  </div>
                </section>
              )
            })}
            {/* 无结果空态：搜索/筛选组合下没有任何匹配时提示（结果数 aria-live 已在工具栏） */}
            {visible.length === 0 && (
              <div className="learning-empty" role="status">
                <p>没有匹配的学习内容</p>
                <button className="btn" type="button" onClick={clearFilter}>清除筛选</button>
              </div>
            )}
          </div>
        </section>

        <section className="learning-section" aria-labelledby="fav-title">
          <div className="learning-section-head">
            <div>
              <h2 id="fav-title">我的收藏</h2>
              <p>收藏会同步到你的账户，在任意文章页都能加入或移除。</p>
            </div>
            <span className="learning-topic-count" id="learning-favorites-count">{learnFavSet.size} 篇</span>
          </div>
          <div className="learning-grid is-compact-grid" id="learning-favorites">
            {learnArticles.filter((a) => learnFavSet.has(a.slug)).map((a) => (
              // 同上：星钮移出 Link，浮在紧凑卡右上角
              <div key={a.slug} className="learning-card-cell">
                <Link to={`/learn/${a.slug}`} className="learning-card is-compact">
                  <div className="learning-card-topline">
                    <span className="learning-category">{a.cat}</span>
                  </div>
                  <span className="learning-card-title">{a.title}</span>
                  <span className="learning-card-summary">{a.summary}</span>
                  <div className="learning-card-foot">{a.minutes} 分钟 · 阅读 <Icon name="arrow" size={13} /></div>
                </Link>
                <button
                  className="learning-fav learning-fav-float in-compact"
                  type="button"
                  aria-pressed="true"
                  aria-label={`取消收藏 ${a.title}`}
                  onClick={() => onClickFav(a)}
                ><Icon name="star-filled" size={16} /></button>
              </div>
            ))}
            {learnFavSet.size === 0 && <p className="learning-empty" role="status">还没有收藏的文章，在卡片上点星标即可收藏。</p>}
          </div>
        </section>

        <aside className="learning-note">
          <Icon name="shield" />
          <span>学习内容用于解释传统命理的结构与方法边界，不构成对个人未来的确定性预测，也不替代医疗、法律或财务建议。文中的干支举例只用于说明推导过程。</span>
        </aside>
      </div>
    </main>
  )
}
