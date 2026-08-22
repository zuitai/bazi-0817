// ============================================================
// 文件作用：名人命盘库列表页——从 mocks/celebrity.ts 单一真源取数
// 使用方：  路由 /celebrity
// 对外暴露：<CelebrityList>
// 纪律：    celeb-shell / celeb-breadcrumb / celeb-hero / celeb-picker / celeb-fields /
//           celeb-field-chip / celeb-list / celeb-person / celeb-grid 全部走域内 css；
//           「12 位」等数字一律由数据 length 推导；未收录人物标「整理中」徽标，
//           点进详情给「整理中」空态（禁止静默兜底显示他人）
// ============================================================

import { Link } from 'react-router-dom'
import { Icon } from '../../components/ui/Icon'
import { useState } from 'react'
import { celebrityProfiles } from '../../mocks/celebrity'

export function CelebrityList() {
  const [filter, setFilter] = useState('全部')
  const [q, setQ] = useState('')

  // 领域 chip 由数据去重推导，不再硬编码清单
  const fields = ['全部', ...Array.from(new Set(celebrityProfiles.map((p) => p.field)))]

  // 搜索 + 领域筛选组合过滤（picker 快速切换与主区网格共用同一份结果，行为同步）
  const filtered = celebrityProfiles.filter((c) => {
    const inField = filter === '全部' || c.field === filter
    // 提示承诺可搜「姓名、身份、领域、生卒年或实算干支」，过滤字段必须与之对齐（bio≈身份，years=生卒年）
    const inQ = !q || c.name.includes(q) || c.bio.includes(q) || c.years.includes(q) || c.field.includes(q) || c.ganzhi.includes(q)
    return inField && inQ
  })
  const hasFilter = filter !== '全部' || q.length > 0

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

        <details className="celeb-picker">
          <summary className="celeb-picker-summary">
            <Icon name="user" size={17} />
            <span className="celeb-picker-title">换一位人物</span>
            <span className="celeb-picker-count">共 <span className="num">{celebrityProfiles.length}</span> 位人物</span>
            <span className="celeb-picker-toggle" aria-hidden="true" />
          </summary>
          <div className="celeb-picker-body">
            <div className="celeb-search-field">
              <label htmlFor="celeb-search">搜索人物</label>
              <input id="celeb-search" data-celeb-search type="search" autoComplete="off" placeholder="姓名、领域、干支，如「毛泽东」「书法」" aria-describedby="celeb-search-hint" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onSearchKeyDown} />
              <span className="celeb-search-hint" id="celeb-search-hint">可搜姓名、身份、领域、生卒年或实算干支；按 Esc 清空。</span>
            </div>
            <div className="celeb-fields" role="group" aria-label="按领域筛选">
              {fields.map((f) => (
                <button key={f} className={`celeb-field-chip${filter === f ? ' is-active' : ''}`} type="button" data-celeb-field={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>
                  {f} <small>{celebrityProfiles.filter((c) => f === '全部' || c.field === f).length}</small>
                </button>
              ))}
            </div>
            <ul className="celeb-list" aria-label="人物快速切换">
              {filtered.map((c) => (
                <li className="celeb-person" key={c.slug}>
                  <span className="celeb-person-name">{c.name}{!c.ready && <span className="celeb-badge-pending">整理中</span>}<small>{c.years}</small></span>
                  <span className="celeb-person-field">{c.field}</span>
                  <span className="celeb-person-chart">日主 <b>{c.dayMaster}</b><small>{c.ready ? '· 实算四柱' : '· 解读整理中'}</small></span>
                  <Link className="celeb-link-button" to={`/celebrity/${c.slug}`}>{c.ready ? '查看完整命盘' : '查看解读进度'}</Link>
                </li>
              ))}
              {filtered.length === 0 && <li className="celeb-person-empty">没有匹配的人物，换个关键词或清除领域筛选试试。</li>}
            </ul>
          </div>
        </details>

        <div className="celeb-layout">
          <div className="celeb-main">
            <section className="paper-card celeb-card" aria-labelledby="celeb-list-title">
              <h2 className="celeb-card-title" id="celeb-list-title">
                <Icon name="document" size={16} /><span className="num">{filtered.length}</span> 位人物一览
              </h2>
              {/* 主区网格与 picker 共用同一份筛选结果，行为同步 */}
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

            <section className="celeb-card" aria-labelledby="celeb-boundary-title">
              <h2 className="celeb-card-title" id="celeb-boundary-title">
                <Icon name="shield" size={16} />分析边界
              </h2>
              <ul className="celeb-boundary">
                <li>条形长度与百分比呈现的是结构层次，不是旺衰百分比，也不是吉凶评分。</li>
                <li>「日主辛金」这类表述不等于固定性格，只表示分析从这个日干开始。</li>
                <li>不能仅凭某一五行偏重推导职业、健康或吉凶结论。</li>
                <li>大运只列干支与时间区间；每一步是否有利要结合整张盘与现实条件判断，本页不评价。</li>
                <li>本库对人物只做结构描述与公开年表对照，不作性格论断、健康推断或家庭关系推断。</li>
              </ul>
            </section>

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
