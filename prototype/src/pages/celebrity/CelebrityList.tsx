// ============================================================
// 文件作用：名人命盘库列表页——从 mocks/celebrity.ts 单一真源取数
// 使用方：  路由 /celebrity
// 对外暴露：<CelebrityList>
// 纪律：    celeb-shell / celeb-breadcrumb / celeb-hero / celeb-toolbar / celeb-fields /
//           celeb-field-chip / celeb-grid 全部走域内 css；
//           「N 位」等数字一律由数据 length 推导；未收录人物标「整理中」徽标，
//           点进详情给「整理中」空态（禁止静默兜底显示他人）
// 减负纪律（2026-08-22 信息减负六律）：原「换一位人物」折叠里的 13 行快切列表与
//           主区网格是同一批数据的双份 UI——删除快切列表，搜索 + 领域筛选提为
//           常驻工具区（筛选能力覆盖快切功能，属律一去重而非减功能）；
//           侧栏「分析边界」五条不再跨页整块复制，收进 FoldNote 一句话 + 详情页链接
// ============================================================

import { Link } from 'react-router-dom'
import { Icon } from '../../components/ui/Icon'
import { FoldNote } from '../../components/ui/FoldNote'
import { useState } from 'react'
import { celebrityProfiles } from '../../mocks/celebrity'

export function CelebrityList() {
  const [filter, setFilter] = useState('全部')
  const [q, setQ] = useState('')

  // 领域 chip 由数据去重推导，不再硬编码清单
  const fields = ['全部', ...Array.from(new Set(celebrityProfiles.map((p) => p.field)))]

  // 搜索 + 领域筛选组合过滤（主区网格唯一消费方，不再有第二份同步 UI）
  const filtered = celebrityProfiles.filter((c) => {
    const inField = filter === '全部' || c.field === filter
    // 提示承诺可搜「姓名、身份、领域、生卒年或实算干支」，过滤字段必须与之对齐（bio≈身份，years=生卒年）
    const inQ = !q || c.name.includes(q) || c.bio.includes(q) || c.years.includes(q) || c.field.includes(q) || c.ganzhi.includes(q)
    return inField && inQ
  })
  const hasFilter = filter !== '全部' || q.length > 0
  // 边界 FoldNote 里「查看完整版」的去处：库里第一位已收录（ready）的人物详情页
  const firstReady = celebrityProfiles.find((p) => p.ready)

  /** 搜索框键盘处理：按 Esc 清空搜索词（与下方提示承诺一致） */
  const onSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') setQ('')
  }

  return (
    <main className="desktop-shell celeb-shell">
      <img className="decor-bamboo" src="/assets/bamboo.svg" alt="" />
      <div className="content-layer">
        <nav className="celeb-breadcrumb" aria-label="面包屑">
          <Link to="/"><Icon name="back" size={12} />首页</Link>
          <span aria-hidden="true">/</span>
          {/* 当前页即列表自身，中间项不再链回自己；计数为数据数字（律二 .num） */}
          <span aria-current="page" className="num">{celebrityProfiles.length} 位人物</span>
        </nav>

        <header className="celeb-hero">
          <div className="celeb-hero-top">
            <div>
              <span className="celeb-eyebrow">名人命盘库 · <span className="num">{celebrityProfiles.length}</span> 位参考命盘</span>
              <h1 className="celeb-title">名人命盘</h1>
              <span className="celeb-aka">结构展示 · 四柱由本机排盘引擎实算 · 出生时刻据史料推定</span>
            </div>
            <span className="celeb-seal" aria-hidden="true">命<br />盘</span>
          </div>
        </header>

        {/* 常驻工具区：搜索 + 领域筛选（原折叠快切列表已按律一去重删除，筛选入口不再需要展开即达） */}
        <div className="celeb-toolbar">
          <div className="celeb-search-field">
            <label htmlFor="celeb-search">搜索人物</label>
            <input id="celeb-search" data-celeb-search type="search" autoComplete="off" placeholder="姓名、领域、干支，如「毛泽东」「书法」" aria-describedby="celeb-search-hint" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onSearchKeyDown} />
            <span className="celeb-search-hint" id="celeb-search-hint">可搜姓名、身份、领域、生卒年或实算干支；按 Esc 清空。</span>
          </div>
          <div className="celeb-fields" role="group" aria-label="按领域筛选">
            {fields.map((f) => (
              <button key={f} className={`celeb-field-chip${filter === f ? ' is-active' : ''}`} type="button" data-celeb-field={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>
                {f} <small className="num">{celebrityProfiles.filter((c) => f === '全部' || c.field === f).length}</small>
              </button>
            ))}
          </div>
        </div>

        <div className="celeb-layout">
          <div className="celeb-main">
            <section className="paper-card celeb-card" aria-labelledby="celeb-list-title">
              <h2 className="celeb-card-title" id="celeb-list-title">
                <Icon name="document" size={16} /><span className="num">{filtered.length}</span> 位人物一览
              </h2>
              <div className="celeb-grid">
                {filtered.map((c) => (
                  <Link to={`/celebrity/${c.slug}`} key={c.slug} className="celeb-grid-card">
                    <div className="celeb-grid-name">{c.name}{!c.ready && <span className="celeb-badge-pending">整理中</span>}</div>
                    <div className="celeb-grid-meta">{c.years} · {c.field}</div>
                    {c.ready ? (
                      <>
                        <div className="celeb-grid-daymaster">日主 {c.dayMaster}</div>
                        <div className="celeb-grid-ganzhi">{c.ganzhi}</div>
                      </>
                    ) : (
                      <div className="celeb-grid-ganzhi">{c.bio}</div>
                    )}
                  </Link>
                ))}
                {/* 无结果空态：原空态长在快切列表里，列表删除后由主网格承接（行为不回退） */}
                {filtered.length === 0 && (
                  <p className="celeb-grid-empty" role="status">没有匹配的人物，换个关键词或清除领域筛选试试。</p>
                )}
              </div>
              {hasFilter && (
                <p className="celeb-note" role="status">
                  当前显示 <span className="num">{filtered.length} / {celebrityProfiles.length}</span> 位：已应用「{filter !== '全部' ? filter : '全部领域'}{q ? ` · 关键词「${q}」` : ''}」筛选。
                </p>
              )}
            </section>
          </div>

          <aside className="celeb-aside" aria-label="分析与边界">
            <section className="celeb-card">
              <h2 className="celeb-card-title">
                <Icon name="shield" size={16} />为什么建这个库
              </h2>
              <p className="celeb-why">把同一套排盘方法应用到公开人物的出生信息上，看结构与公开年表的吻合度。库只展示结构，不评价吉凶；遇到出生时刻不确定的人物，会逐条标注可靠度。</p>
            </section>

            {/* 分析边界（律一）：五条完整版在人物详情页侧栏，列表页不再整块复制——
                折叠态一行标题，展开一句话 + 详情页链接 */}
            <FoldNote title="分析边界">
              <p>条形与百分比只呈现结构层次，不作旺衰或吉凶评分；人物命盘仅作结构描述与公开年表对照。</p>
              {firstReady && (
                <p>
                  <Link className="celeb-fold-link" to={`/celebrity/${firstReady.slug}`}>查看完整分析边界（人物详情页）<Icon name="arrow" size={12} /></Link>
                </p>
              )}
            </FoldNote>

            <section className="celeb-card">
              <h2 className="celeb-card-title">
                <Icon name="user" size={17} />用同一套方法看你自己
              </h2>
              <div className="celeb-cta">
                <Link className="btn btn-primary" to="/chart/new"><Icon name="calendar" />创建我的命盘</Link>
                <Link className="btn" to="/chart/demo"><Icon name="arrow" size={15} />打开我已有的命盘</Link>
                <p>上面这一整套——四柱、藏干十神、五行占比、大运时间轴——用的是同一个排盘引擎。排盘在你的浏览器本地完成，出生信息不上传服务器。</p>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </main>
  )
}
