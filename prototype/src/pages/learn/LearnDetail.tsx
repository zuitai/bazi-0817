// ============================================================
// 文件作用：学习中心文章详情页（正文 / 依据 / 行动清单 / 工具与上下篇导航）
// 使用方：  路由 /learn/:slug
// 对外暴露：<LearnDetail>
// 数据真源：mocks/learn.ts——元信息读 learnArticles、正文读 learnDetails、
//           已读/收藏走共享集合；slug 不在真源时给「未找到」空态，禁止静默显示其他文章；
//           上一篇/下一篇按 learnArticles 序列动态计算，到头回列表
// 空态纪律（信息减负）：learnDetails 没有正文的 slug 不再用摘要冒充正文，
//           摘要只出现在「本节要点」引导位，正文区给唯一的「全文整理中」空态；
//           无「练一练」内容的文章不渲染空占位节（不占 section 层级）；
//           页内免责句删除（全局页脚 UserLayout 已有，律一）
// XSS：  正文以 JSX 渲染（<strong> 拆成元素片段），不使用 dangerouslySetInnerHTML
// ============================================================

import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { toast } from '../../components/ui/Toast'
import { Icon } from '../../components/ui/Icon'
import {
  learnArticles,
  learnDetails,
  levelLabel,
  learnFavSet,
  learnReadSet,
  toggleFav,
  toggleRead,
} from '../../mocks/learn'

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

export function LearnDetail() {
  const { slug } = useParams()
  // 元信息只认 learnArticles 真源：不在列表里的 slug 一律走「未找到」空态
  const meta = learnArticles.find((x) => x.slug === slug)
  const curSlug = meta?.slug ?? ''
  // 正文只认 learnDetails 真源：没有正文的 slug 走「全文整理中」空态（不再拿摘要冒充）
  const full = meta ? learnDetails[meta.slug] : undefined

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

  /** 收藏切换：详情页唯一收藏入口（标题旁）；目录区不再重复放一枚（律一） */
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

  return (
    <main className="article-page">
      <img className="decor-bamboo" src="/assets/bamboo.svg" alt="" />
      <img className="decor-mountains" src="/assets/mountains.svg" alt="" />
      {/* 无正文文章没有章节目录可言：收起左列目录栏，布局降为两栏（is-slim） */}
      <div className={full ? 'article-layout' : 'article-layout is-slim'}>
        {full && (
          <aside className="article-toc">
            <div className="toc-card">
              <h2>本节目录</h2>
              <nav className="toc-links" aria-label="本节目录">
                {full.sections.map((s, i) => (
                  <a key={i} href={`#s-${i + 1}`} aria-current={i === 0 ? 'location' : undefined}>{String(i + 1).padStart(2, '0')} · {s.h}</a>
                ))}
              </nav>
            </div>
          </aside>
        )}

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
              {/* 更新日期只在真有正文（真源给了 updated）时展示，空态不放假日期 */}
              {full && <span className="update">更新于 {full.updated}</span>}
            </div>
            <button className="article-save-button" type="button" aria-pressed={faved ? 'true' : 'false'} onClick={onSave}>
              {faved ? <Icon name="star-filled" size={15} /> : <Icon name="star" size={15} />}{faved ? '已收藏' : '收藏'}
            </button>
          </header>
          <section className="article-lead">
            <div>
              <strong>本节要点</strong>
              {/* 有正文取首章首段；无正文用列表真源摘要——摘要只在此处出现一次 */}
              <p>{full ? full.sections[0]?.p[0] : meta.summary}</p>
            </div>
          </section>

          {full ? (
            <>
              {full.sections.map((s, i) => (
                <section className="article-section" id={`s-${i + 1}`} key={i}>
                  <h2>{String(i + 1).padStart(2, '0')} · {s.h}</h2>
                  {s.p.map((p, j) => <p key={j}>{parseStrongText(p)}</p>)}
                </section>
              ))}

              {full.basis.length > 0 && (
                <section className="article-section" id="basis">
                  <h2>判断依据</h2>
                  <ol className="evidence-chips">
                    {full.basis.map((b, i) => <li key={i}>{b}</li>)}
                  </ol>
                </section>
              )}

              {full.actions.length > 0 && (
                <section className="article-section" id="actions">
                  <h2>可以怎么做</h2>
                  <div className="action-list">
                    {full.actions.map((a, i) => (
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
            </>
          ) : (
            /* 全文整理中空态：沿用项目「整理中」金色徽标语言，全页仅此一处占位 */
            <div className="article-pending" role="status">
              <span className="article-pending-badge">全文整理中</span>
              <h2>这篇文章的完整正文还在整理</h2>
              <p>目前可以先读上方要点摘要；全文与配套小节核对完成后会在这里替换。先点下方「已读本节」也能记录学习进度。</p>
            </div>
          )}

          <section className="article-section" id="boundary">
            <h2>分析边界</h2>
            <p>本文用于解释命理概念与使用方法，不构成对个人性格或未来的预测。任何单一概念都只是分析的起点，结论需要结合月令、其它干支与现实条件一起判断。</p>
          </section>

          {/* 「练一练」空占位节已删除：无内容不占 section 层级，待练习数据进真源后再随正文恢复 */}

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
          {/* 页内免责句已删除：全局页脚（UserLayout）已有同句，律一不再重复 */}
        </article>

        <aside className="article-side">
          {/* 依据卡空态处理：没有判断依据数据就整块不渲染，不留空壳标题 */}
          {full && full.basis.length > 0 && (
            <section className="side-card">
              <h2>本节依据</h2>
              <div className="related-list">
                {full.basis.slice(0, 2).map((b, i) => (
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
