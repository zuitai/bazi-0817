// ============================================================
// 文件作用：学习中心列表页（hero 进度 / 继续学习 / 推荐 / 分组列表 / 收藏 / 边界折叠）
// 使用方：  路由 /learn；本页同时作为学习域真源的兼容 re-export 出口
// 对外暴露：<LearnList>；learnArticles / learnReadSet / learnFavSet / toggleRead /
//           toggleFav / levelLabel / LearnItem（全部 re-export 自 mocks/learn.ts 真源）
// 数据真源：mocks/learn.ts（信息减负律六：列表 / 详情 / Me 页共用同一份清单与
//           交互集合，本页不再保留页内字面量；Me.tsx 经本页 re-export 取 learnReadSet，
//           引用的是同一个 Set 实例）
// 减负纪律（2026-08-22 信息减负六律）：进度卡只留「已读/总篇 + 进度条」主数据，
//           时长/连续天数压成一行小字；专题 chip 默认折叠（难度与搜索内联保留）；
//           推荐区排除继续学习当前篇；页尾边界说明收进 FoldNote 默认折叠
// ============================================================

import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from '../../components/ui/Toast'
import { Icon } from '../../components/ui/Icon'
import { FoldNote } from '../../components/ui/FoldNote'
import {
  learnArticles,
  learnTopicGroups,
  learnReadSet,
  learnFavSet,
  toggleFav,
  levelLabel,
  type LearnItem,
} from '../../mocks/learn'

// —— 兼容 re-export：Me.tsx 等既有消费方从本页 import 的符号不断（G5 批再切直连真源），
//    re-export 与上面 import 指向 mocks/learn.ts 的同一实例（集合单例不分裂）——
export {
  learnArticles,
  learnReadSet,
  learnFavSet,
  toggleRead,
  toggleFav,
  levelLabel,
} from '../../mocks/learn'
export type { LearnItem } from '../../mocks/learn'

// 专题筛选项由真源分类去重派生（顺序=数据出现顺序，与原硬编码一致），不再页面写死
const categories = ['全部', ...Array.from(new Set(learnArticles.map((a) => a.cat)))]
const levels: Array<LearnItem['level'] | '全部'> = ['全部', 'beginner', 'intermediate', 'advanced']

export function LearnList() {
  // 模块级共享集（learnReadSet / learnFavSet）是唯一真源；tick 仅驱动重渲染，
  // 详情页改过共享集后回到列表页，二次挂载时也会从模块集重新读取，进度/收藏随之刷新
  const [readTick, setReadTick] = useState(0)
  const [favTick, setFavTick] = useState(0)
  const [query, setQuery] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)
  // 多选筛选集合（空 = 不筛该维度，即"全部"）
  const [catSel, setCatSel] = useState<Set<string>>(new Set())
  const [levelSel, setLevelSel] = useState<Set<LearnItem['level']>>(new Set())
  // 专题区折叠态：默认折叠只露「全部 + 已选」，展开才见全部专题（律三收纳，功能全可达）
  const [catOpen, setCatOpen] = useState(false)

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

  // 折叠态只渲染「全部 + 已选中的专题」，避免 10 个 chip 常驻平铺（律三）；
  // 已选项必须保持可见——否则选中后 chip 消失、用户无从取消
  const shownCats = catOpen
    ? categories
    : ['全部', ...categories.filter((c) => c !== '全部' && catSel.has(c))]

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
            <p>共 {learnArticles.length} 篇文章分为 {learnTopicGroups.length} 个专题：先把四柱与五行的坐标系搭起来，再进入十天干、十二地支与十神关系，最后是大运流年与常见题型。每篇都标明难度、所需时间与分析边界。</p>
            <div className="learning-hero-points">
              <span><Icon name="check" size={14} />方法论团队审核</span>
              <span><Icon name="shield" size={14} />不做确定性断言</span>
              <span><Icon name="document" size={14} />阅读位置自动记录</span>
            </div>
          </div>
          {/* 进度卡减配（律四）：主数字「已读/总篇」+ 进度条是唯一主角，
              时长/连续天数压成一行小字；热力图等示意死数据整块移除（律三） */}
          <div className="learning-progress" aria-labelledby="learning-progress-title">
            <h2 id="learning-progress-title">我的学习进度</h2>
            <div className="learning-progress-stats">
              <div><strong className="num">{readCount} / {total}</strong><small>已完成 {percent}%</small></div>
            </div>
            <div className="learning-progress-track" role="progressbar" aria-labelledby="learning-progress-title" aria-valuemin={0} aria-valuemax={total} aria-valuenow={readCount}>
              <span id="learning-progress-bar" style={{ width: `${percent}%` }} />
            </div>
            <p className="learning-progress-sub">累计学习 <span className="num">{readMinutes}</span> 分钟 · 连续学习 6 天（示意）</p>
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
            {/* 推荐与「继续学习」同一篇会交叠：排除当前继续目标（律一去重） */}
            {[
              { reason: '日主乙木生于申月 → 印重身弱', title: '十神快速对照', slug: 'shishen' },
              { reason: '当前大运乙酉（23-32 岁） → 比肩帮身', title: '大运与流年的结构差异', slug: 'luck-pillar' },
              { reason: '火占比仅 1.6% → 输出通道偏薄', title: '天干地支基础', slug: 'tiangan-dizhi' },
            ].filter((r) => r.slug !== continueTarget.slug).map((r) => (
              <article className="learning-reco" key={r.slug}>
                <p className="learning-reco-reason"><Icon name="star-filled" size={13} />{r.reason}</p>
                <Link to={`/learn/${r.slug}`} className="learning-card">
                  <div className="learning-card-topline">
                    <span className="learning-category">为你推荐</span>
                    {/* 时长按 slug 从真源取值 */}
                    <span className="num">{minutesOf(r.slug)} 分钟</span>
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
                  {shownCats.map((c) => (
                    <button
                      key={c}
                      className="learning-filter"
                      type="button"
                      aria-pressed={c === '全部' ? catSel.size === 0 : catSel.has(c)}
                      onClick={() => toggleCat(c)}
                    >{c}</button>
                  ))}
                  {/* 专题展开/收起：折叠时只占一枚 chip 的位置，全部专题仍可达（律三收纳不减功能）；
                      按钮位于 chip 容器内，aria-controls 不指向自身容器、仅以 aria-expanded 表态 */}
                  <button
                    className="learning-filter is-toggle"
                    type="button"
                    aria-expanded={catOpen}
                    onClick={() => setCatOpen((v) => !v)}
                  >
                    {catOpen ? '收起专题' : `全部专题 ${categories.length - 1}`}
                    <Icon name={catOpen ? 'chevron-up' : 'chevron-down'} size={12} />
                  </button>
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
            {learnTopicGroups.map((g) => {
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
                            <span className="num">{a.minutes} 分钟</span>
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

        {/* 页尾边界说明 70 字常驻平铺会垫在正文流末尾：收进 FoldNote 默认折叠（律三） */}
        <FoldNote title="学习内容边界" className="learning-note-fold">
          <p>学习内容用于解释传统命理的结构与方法边界，不构成对个人未来的确定性预测，也不替代医疗、法律或财务建议。文中的干支举例只用于说明推导过程。</p>
        </FoldNote>
      </div>
    </main>
  )
}
