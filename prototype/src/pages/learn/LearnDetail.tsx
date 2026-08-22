// ============================================================
// 文件作用：学习中心文章详情页（复刻旧项目 learn-day-master.html 与 learn 详情）
// 使用方：  路由 /learn/:slug
// 对外暴露：<LearnDetail>
// 数据真源：标题/分类/时长等元信息一律从 LearnList 的 learnArticles 单源读取（长/短标题全站同口径）；
//           本页只扩展「完整正文」字典；slug 不在真源时给「未找到」空态，禁止静默显示其他文章；
//           上一篇/下一篇按 learnArticles 序列动态计算，到头回列表
// XSS：  正文以 JSX 渲染（<strong> 拆成元素片段），不使用 dangerouslySetInnerHTML
// ============================================================

import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { toast } from '../../components/ui/Toast'
import { Icon } from '../../components/ui/Icon'
import {
  learnArticles,
  levelLabel,
  learnFavSet,
  learnReadSet,
  toggleFav,
  toggleRead,
} from './LearnList'

/** 将段落字符串里的 <strong>…</strong> 解析为 JSX 片段（只承认强标签，不执行任何内联脚本 / 事件属性） */
function parseStrongText(text: string) {
  // 按 <strong>…</strong> 段切分，仅承认强标签，其余一律原文可见
  const parts = text.split(/<strong>|<\/strong>/)
  return parts.map((p, i) =>
    i % 2 === 1 ? (
      <strong key={i}>{p}</strong>
    ) : (
      <span key={i}>{p}</span>
    ),
  )
}

/** 详情页正文真源：只放有完整正文的文章；标题/分类/时长等元信息一律以 learnArticles 为准 */
const DETAILS: Record<string, {
  author: string
  updated: string
  sections: { h: string; p: string[] }[]
  basis: string[]
  actions: { range: string; title: string; p: string }[]
}> = {
  'day-master': {
    author: '方法论组',
    updated: '2026-07-12',
    sections: [
      {
        h: '为什么把日主放在第一位',
        p: [
          '八字排盘有四柱——年、月、日、时，每一柱都有一个天干和一个地支，加起来一共八个字。八个字里有六个能反映五行分布：天干四个、地支四个藏干。',
          '在这六个字里，<strong>日柱的天干</strong>被单独拎出来叫「日主」。它是你出生那一天的天干，由公历日期唯一确定。',
          '我们把日主放在分析的第一位，不是因为它决定性格，而是因为——它是一个稳定且可核对的事实：从出生那天起，它就不会再变。',
        ],
      },
      {
        h: '日主 ≠ 性格，但能看出倾向',
        p: [
          '日主是分析的起点，不是结论。',
          '比如日主甲木：甲木生于不同月份，与不同干支组合，会走出完全不同的路。同一颗种子，落在湿土和沙土里，长出来不一样。',
          '因此，我们只用日主去问两件事：<strong>① 你盘里五行分布的重心在哪里</strong>（不是非黑即白，而是结构层次）；<strong>② 当外部环境给压力或支持时，你的盘如何回应</strong>。',
        ],
      },
      {
        h: '如何与日主相处',
        p: [
          '如果你发现自己「明明知道该做但就是不动」——这不一定是个性问题，可能与你的日主强弱有关。',
          '如果你发现自己「想到一个点子立刻就去做，做完又后悔」——同样不一定是个性问题。',
          '判断依据是盘上的其它字，不是单凭日主。',
        ],
      },
    ],
    basis: [
      '判断依据：日柱唯一确定，由公历日期 → 农历 → 干支日序查表得到；不同排盘工具给同一日柱应一致。',
      '日主强弱：综合月令（季节）、得地（地支藏干本气）、得势（同类天干数量）、得气（地支生扶）四项打分。',
    ],
    actions: [
      { range: '今天', title: '写下你出生那天的日干', p: '打开你的命盘详情，把日柱那行的天干抄下来。如果你不确定是哪一天，可以回看出生证明或户口本。' },
      { range: '本周', title: '把日主放进你的待办', p: '挑一件与日主五行一致的事（比如甲木的人可以做一件"生发"的小事），观察你完成它的节奏——是快还是慢。' },
      { range: '本月', title: '把日主讲给一位朋友', p: '不需要讲术语。讲「我做事喜欢先想清楚再动」或「我会先动起来再校正」就够了，看朋友的反应是不是「这不就是你」。' },
    ],
  },
  'tiangan-dizhi': {
    author: '方法论组',
    updated: '2026-06-04',
    sections: [
      {
        h: '天干与地支是什么',
        p: [
          '十天干：甲乙丙丁戊己庚辛壬癸。它们按"五行分阴阳"分成五对：甲乙属木、丙丁属火、戊己属土、庚辛属金、壬癸属水。每对的前者（甲、丙、戊、庚、壬）为阳，后者（乙、丁、己、辛、癸）为阴。',
          '十二地支：子丑寅卯辰巳午未申酉戌亥。它们的五行归属更复杂——不仅有本气，还有藏干。',
        ],
      },
      {
        h: '六十甲子',
        p: [
          '天干与地支按顺序两两配对，从甲子、乙丑……一直排到癸亥，得到 60 组，称为六十甲子。',
          '这 60 组不会重复——它是循环的最小单位。年、月、日、时都用这套循环来记录。',
        ],
      },
    ],
    basis: [
      '天干五行：甲乙木 / 丙丁火 / 戊己土 / 庚辛金 / 壬癸水。',
      '地支五行：寅卯木 / 巳午火 / 辰戌丑未土 / 申酉金 / 亥子水。',
    ],
    actions: [
      { range: '今天', title: '把天干与五行配对表默写一遍', p: '5 分钟，写错了没关系。把它贴在看得见的地方。' },
      { range: '本周', title: '把出生年份拆成干支', p: '查一下「1994 年」的干支是什么（甲戌），感受一下"年柱"是怎么来的。' },
    ],
  },
}

export function LearnDetail() {
  const { slug } = useParams()
  // 元信息只认 learnArticles 真源：不在列表里的 slug 一律走「未找到」空态
  const meta = learnArticles.find((x) => x.slug === slug)
  const curSlug = meta?.slug ?? ''
  const full = meta ? DETAILS[meta.slug] : undefined

  // 真源序列上的上一篇 / 下一篇：到头则回列表，不再出现「下一篇指向自己」
  const idx = meta ? learnArticles.findIndex((x) => x.slug === meta.slug) : -1
  const prevArticle = idx > 0 ? learnArticles[idx - 1] : undefined
  const nextArticle = idx >= 0 && idx < learnArticles.length - 1 ? learnArticles[idx + 1] : undefined

  const [doneTick, setDoneTick] = useState(0)
  const [favTick, setFavTick] = useState(0)
  void doneTick
  void favTick
  const faved = curSlug !== '' && learnFavSet.has(curSlug)
  const done = curSlug !== '' && learnReadSet.has(curSlug)

  /** 收藏切换：写共享集并对其点击处 aria-pressed 即时更新 */
  const onSave = () => {
    const now = toggleFav(curSlug)
    setFavTick((t) => t + 1)
    toast[now ? 'success' : 'info'](now ? `已收藏《${meta!.title}》` : `已取消收藏《${meta!.title}》`)
  }
  /** 已读本节：切换该篇已读标记并提示 */
  const onDone = () => {
    toggleRead(curSlug)
    setDoneTick((t) => t + 1)
    toast.success(done ? '已标记为未读' : '已标记为已读本节，返回列表后进度会刷新')
  }
  /** 回到顶部：尊重系统「减弱动效」偏好（UI 规范 §8） */
  const scrollTop = () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
  }
  /** 记笔记：原型阶段只弹提示，不打开空页 */
  const onNote = () => toast.info('笔记功能即将上线，当前为演示预览')

  // ——「未找到」空态：无效 slug 不再静默显示其他文章——
  if (!meta) {
    return (
      <main className="article-page">
        <img className="decor-bamboo" src="/assets/bamboo.svg" alt="" />
        <img className="decor-mountains" src="/assets/mountains.svg" alt="" />
        <div className="learning-empty" role="status">
          <h2>没有找到这篇文章</h2>
          <p>「{slug}」不在学习中心的文章列表里，可能已下线或链接有误。</p>
          <Link className="btn btn-primary" to="/learn"><Icon name="back" size={15} /> 返回学习中心</Link>
        </div>
      </main>
    )
  }

  // 有完整正文用正文；没有则给通用的逐篇摘要详情（保证标题不错位）
  const sections = full?.sections ?? [{ h: '本节要点', p: [meta.summary] }]
  const basis = full?.basis ?? []
  const actions = full?.actions ?? []

  return (
    <main className="article-page">
      <img className="decor-bamboo" src="/assets/bamboo.svg" alt="" />
      <img className="decor-mountains" src="/assets/mountains.svg" alt="" />
      <div className="article-layout">
        <aside className="article-toc">
          <div className="toc-card">
            <h2>本节目录</h2>
            <nav className="toc-links" aria-label="本节目录">
              {sections.map((s, i) => (
                <a key={i} href={`#s-${i + 1}`} aria-current={i === 0 ? 'location' : undefined}>{String(i + 1).padStart(2, '0')} · {s.h}</a>
              ))}
            </nav>
            <button className="toc-save" type="button" aria-pressed={faved ? 'true' : 'false'} onClick={onSave}>
              {faved ? <Icon name="star-filled" size={15} /> : <Icon name="star" size={15} />}{faved ? '已收藏' : '收藏到我的清单'}
            </button>
          </div>
        </aside>

        <article className="article-main">
          <Link className="back-to-learning" to="/learn"><Icon name="back" size={13} />返回学习中心</Link>
          {/* 面包屑中间的分类项只是定位提示，不带筛选参数故不做链接（避免「点了没反应/丢失上下文」） */}
          <div className="breadcrumb"><Link to="/learn">学习</Link><span aria-hidden="true"><Icon name="arrow" size={12} /></span><span>{meta.cat}</span><span aria-hidden="true"><Icon name="arrow" size={12} /></span><span aria-current="page">{meta.title}</span></div>
          <header className="article-header">
            <h1>{meta.title}</h1>
            <div className="article-meta">
              <span className="author-mark" aria-hidden="true">{(full?.author ?? '方法论组').slice(0, 1)}</span>
              <span>{full?.author ?? '方法论组'}</span>
              <span>·</span>
              <span>分类：{meta.cat}</span>
              <span>·</span>
              <span>{meta.minutes} 分钟</span>
              <span className="update">更新于 {full?.updated ?? '2026-08-19'}</span>
            </div>
            <button className="article-save-button" type="button" aria-pressed={faved ? 'true' : 'false'} onClick={onSave}>
              {faved ? <Icon name="star-filled" size={15} /> : <Icon name="star" size={15} />}{faved ? '已收藏' : '收藏'}
            </button>
          </header>
          <section className="article-lead">
            <div>
              <strong>本节要点</strong>
              <p>{sections[0]?.p[0]}</p>
            </div>
          </section>

          {sections.map((s, i) => (
            <section className="article-section" id={`s-${i + 1}`} key={i}>
              <h2>{String(i + 1).padStart(2, '0')} · {s.h}</h2>
              {s.p.map((p, j) => <p key={j}>{parseStrongText(p)}</p>)}
            </section>
          ))}

          {basis.length > 0 && (
            <section className="article-section" id="basis">
              <h2>判断依据</h2>
              <ol className="evidence-chips">
                {basis.map((b, i) => <li key={i}>{b}</li>)}
              </ol>
            </section>
          )}

          {actions.length > 0 && (
            <section className="article-section" id="actions">
              <h2>可以怎么做</h2>
              <div className="action-list">
                {actions.map((a, i) => (
                  <article className="action-item" key={i}>
                    <span className="action-range">{a.range}</span>
                    <div>
                      <strong>{a.title}</strong>
                      <p>{a.p}</p>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          <section className="article-section" id="boundary">
            <h2>分析边界</h2>
            <p>本文用于解释命理概念与使用方法，不构成对个人性格或未来的预测。任何单一概念都只是分析的起点，结论需要结合月令、其它干支与现实条件一起判断。</p>
          </section>

          <section className="article-section" id="quiz">
            <h2>练一练</h2>
            <p>本节的配套练习整理中，上线后会出现在这里；现在可以先点下方「已读本节」记录学习进度。</p>
          </section>

          <div className="article-tools">
            <button className="btn" type="button" onClick={scrollTop}><Icon name="chevron-up" size={15} /> 回到顶部</button>
            <button className="btn btn-read-done" type="button" data-done={done ? 'true' : 'false'} aria-pressed={done ? 'true' : 'false'} onClick={onDone}><Icon name="check" size={15} /> 已读本节</button>
            <button className="btn inline-flex items-center gap-1.5" type="button" onClick={onNote}><Icon name="edit" size={15} />记笔记</button>
          </div>

          <nav className="article-nav">
            {prevArticle ? (
              <Link to={`/learn/${prevArticle.slug}`} className="article-nav-cell">
                <span className="article-nav-label"><Icon name="back" size={13} /> 上一篇</span>
                <span className="article-nav-title">{prevArticle.title}</span>
                <span className="article-nav-meta">{prevArticle.minutes} 分钟 · {levelLabel(prevArticle.level)}</span>
              </Link>
            ) : (
              <Link to="/learn" className="article-nav-cell is-hub">
                <span className="article-nav-label"><Icon name="back" size={13} /> 上一篇</span>
                <span className="article-nav-title">这已经是第一篇</span>
                <span className="article-nav-meta">返回学习中心查看全部内容</span>
              </Link>
            )}
            {nextArticle ? (
              <Link to={`/learn/${nextArticle.slug}`} className="article-nav-cell">
                <span className="article-nav-label">下一篇 <Icon name="arrow" size={13} /></span>
                <span className="article-nav-title">{nextArticle.title}</span>
                <span className="article-nav-meta">{nextArticle.minutes} 分钟 · {levelLabel(nextArticle.level)}</span>
              </Link>
            ) : (
              <Link to="/learn" className="article-nav-cell is-hub">
                <span className="article-nav-label">下一篇 <Icon name="arrow" size={13} /></span>
                <span className="article-nav-title">这已经是最后一篇</span>
                <span className="article-nav-meta">返回学习中心查看全部内容</span>
              </Link>
            )}
          </nav>

          <p className="article-disclaimer"><Icon name="shield" />所有命理内容仅供娱乐参考，不构成医疗、投资、法律或婚恋决策建议。</p>
        </article>

        <aside className="article-side">
          {/* 依据卡空态处理：没有判断依据数据就整块不渲染，不留空壳标题 */}
          {basis.length > 0 && (
            <section className="side-card">
              <h2>本节依据</h2>
              <div className="related-list">
                {basis.slice(0, 2).map((b, i) => (
                  <article className="learning-card" key={i}>
                    <span className="learning-card-title">{b.split('：')[0] || `依据 ${i + 1}`}</span>
                    {/* 这是依据摘录而非可点文章，不放「阅读 ›」误导点击 */}
                  </article>
                ))}
              </div>
            </section>
          )}

          <section className="side-card">
            <h2>概念地图</h2>
            <p style={{ margin: 0, color: 'var(--ink-muted)', fontSize: 'var(--text-2xs)' }}>日主 → 五行分布 → 大运 / 流年 → AI 分章解读</p>
          </section>

          <section className="side-card tool-card">
            <div className="tool-icon"><Icon name="method-structure" size={26} /></div>
            <h3>边学边用</h3>
            <p>把你刚刚理解的概念放进你的命盘，看它在四柱中的位置。</p>
            <Link to="/chart/demo">打开我的命盘 <Icon name="arrow" size={13} /></Link>
          </section>
        </aside>
      </div>
    </main>
  )
}
