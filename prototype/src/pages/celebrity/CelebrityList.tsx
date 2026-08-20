// ============================================================
// 文件作用：名人命盘库列表页（1:1 复刻旧项目 celebrity-report.html 的列表部分）
// 使用方：  路由 /celebrity
// 对外暴露：<CelebrityList>
// 纪律：    celeb-shell / celeb-breadcrumb / celeb-hero / celeb-picker / celeb-fields / celeb-field-chip / celeb-list / celeb-person 全部 1:1 复刻
// ============================================================

import { Link } from 'react-router-dom'
import { useState } from 'react'

const celebrities = [
  { id: 'mao-zedong', name: '毛泽东', years: '1893–1976', field: '政治', ganzhi: '癸酉 · 壬戌 · 丁未 · 壬寅', ganzhiShort: '丁未' },
  { id: 'curie', name: '居里夫人', years: '1867–1934', field: '科学', ganzhi: '丁亥 · 辛亥 · 癸巳 · 己未', ganzhiShort: '癸巳' },
  { id: 'aang-sang', name: '安重根', years: '1879–1910', field: '义士', ganzhi: '己卯 · 甲戌 · 庚午 · 己卯', ganzhiShort: '庚午' },
  { id: 'wang-xizhi', name: '王羲之', years: '303–361', field: '书法', ganzhi: '癸酉 · 壬戌 · 丁未 · 癸卯', ganzhiShort: '丁未' },
  { id: 'tsai-chin', name: '蔡元培', years: '1868–1940', field: '教育', ganzhi: '丁未 · 丙午 · 壬申 · 丁未', ganzhiShort: '壬申' },
  { id: 'sushi', name: '苏轼', years: '1037–1101', field: '文学', ganzhi: '丁丑 · 壬子 · 丙子 · 己亥', ganzhiShort: '丙子' },
  { id: 'tagore', name: '泰戈尔', years: '1861–1941', field: '文学', ganzhi: '辛未 · 庚寅 · 己卯 · 壬申', ganzhiShort: '己卯' },
  { id: 'curie-p', name: '皮埃尔·居里', years: '1859–1906', field: '科学', ganzhi: '己未 · 丙子 · 壬午 · 丁未', ganzhiShort: '壬午' },
  { id: 'lin-yutang', name: '林语堂', years: '1895–1976', field: '文学', ganzhi: '乙未 · 壬午 · 辛酉 · 己亥', ganzhiShort: '辛酉' },
  { id: 'wu-zetian', name: '武则天', years: '624–705', field: '政治', ganzhi: '甲子 · 甲戌 · 庚午 · 丙子', ganzhiShort: '庚午' },
  { id: 'yu-gwang-sun', name: '柳宽顺', years: '1891–1958', field: '独立运动', ganzhi: '辛卯 · 丁酉 · 乙亥 · 丁亥', ganzhiShort: '乙亥' },
  { id: 'sakamoto', name: '坂本龙马', years: '1836–1867', field: '维新', ganzhi: '丙午 · 丁酉 · 辛酉 · 庚寅', ganzhiShort: '辛酉' },
]

const fields = ['全部', '政治', '科学', '义士', '书法', '教育', '文学', '独立运动', '维新']

export function CelebrityList() {
  const [filter, setFilter] = useState('全部')
  const [q, setQ] = useState('')
  const filtered = celebrities.filter((c) => {
    const inField = filter === '全部' || c.field === filter
    const inQ = !q || c.name.includes(q) || c.field.includes(q) || c.ganzhi.includes(q)
    return inField && inQ
  })
  return (
    <main className="desktop-shell celeb-shell">
      <img className="decor-bamboo" src="/assets/bamboo.svg" alt="" />
      <div className="content-layer">
        <nav className="celeb-breadcrumb" aria-label="面包屑">
          <Link to="/"><span aria-hidden="true">‹</span>首页</Link>
          <span aria-hidden="true">/</span>
          <Link to="/#chart">名人命盘库</Link>
          <span aria-hidden="true">/</span>
          <span>全部 12 位</span>
        </nav>

        <header className="celeb-hero">
          <div className="celeb-hero-top">
            <div>
              <span className="celeb-eyebrow">名人命盘库 · 12 位参考命盘</span>
              <h1 className="celeb-title">名人命盘</h1>
              <span className="celeb-aka">结构展示 · 四柱由本机排盘引擎实算 · 出生时刻据史料推定</span>
            </div>
            <span className="celeb-seal" aria-hidden="true">命<br />盘</span>
          </div>
        </header>

        <details className="celeb-picker">
          <summary className="celeb-picker-summary">
            <span aria-hidden="true">👤</span>
            <span className="celeb-picker-title">换一位人物</span>
            <span className="celeb-picker-count">共 12 位人物</span>
            <span className="celeb-picker-toggle" aria-hidden="true" />
          </summary>
          <div className="celeb-picker-body">
            <div className="celeb-search-field">
              <label htmlFor="celeb-search">搜索人物</label>
              <input id="celeb-search" data-celeb-search type="search" autoComplete="off" placeholder="姓名、领域、干支，如「辛金」「科学」" aria-describedby="celeb-search-hint" value={q} onChange={(e) => setQ(e.target.value)} />
              <span className="celeb-search-hint" id="celeb-search-hint">可搜姓名、身份、领域、生卒年或实算干支；按 Esc 清空。</span>
            </div>
            <div className="celeb-fields" role="group" aria-label="按领域筛选">
              {fields.map((f) => (
                <button key={f} className={`celeb-field-chip${filter === f ? ' is-active' : ''}`} type="button" data-celeb-field={f} onClick={() => setFilter(f)}>
                  {f} <small>{celebrities.filter((c) => f === '全部' || c.field === f).length}</small>
                </button>
              ))}
            </div>
            <ul className="celeb-list" aria-labelledby="celeb-picker-title">
              {filtered.map((c) => (
                <li className="celeb-person" key={c.id}>
                  <span className="celeb-person-name">{c.name}<small>{c.years}</small></span>
                  <span className="celeb-person-field">{c.field}</span>
                  <span className="celeb-person-chart">日主 <b>{c.ganzhiShort}</b><small>· 实算四柱</small></span>
                  <Link className="celeb-link-button" to={`/celebrity/${c.id}`}>查看完整命盘</Link>
                </li>
              ))}
            </ul>
          </div>
        </details>

        <div className="celeb-layout">
          <div className="celeb-main">
            <section className="paper-card celeb-card" aria-labelledby="celeb-list-title">
              <h2 className="celeb-card-title" id="celeb-list-title">
                <span aria-hidden="true">📄</span>12 位人物一览
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 'var(--space-3)' }}>
                {celebrities.map((c) => (
                  <Link to={`/celebrity/${c.id}`} key={c.id} style={{
                    display: 'block', padding: 'var(--space-4)', border: '1px solid var(--line)',
                    borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.4)',
                    color: 'var(--ink)'
                  }}>
                    <div style={{ fontFamily: 'var(--serif)', fontSize: 'var(--text-lg)', fontWeight: 700 }}>{c.name}</div>
                    <div style={{ fontSize: 'var(--text-2xs)', color: 'var(--ink-muted)' }}>{c.years} · {c.field}</div>
                    <div style={{ marginTop: 'var(--space-2)', fontFamily: 'var(--serif)', color: 'var(--green)', fontSize: 'var(--text-md)' }}>日主 {c.ganzhiShort}</div>
                    <div style={{ marginTop: 'var(--space-1)', fontSize: 'var(--text-3xs)', color: 'var(--ink-muted)' }}>{c.ganzhi}</div>
                  </Link>
                ))}
              </div>
            </section>
          </div>

          <aside className="celeb-aside" aria-label="分析与边界">
            <section className="celeb-card">
              <h2 className="celeb-card-title">
                <span aria-hidden="true">🛡</span>为什么建这个库
              </h2>
              <p className="celeb-why">把同一套排盘方法应用到公开人物的出生信息上，看结构与公开年表的吻合度。库只展示结构，不评价吉凶；遇到出生时刻不确定的人物，会逐条标注可靠度。</p>
            </section>

            <section className="celeb-card" aria-labelledby="celeb-boundary-title">
              <h2 className="celeb-card-title" id="celeb-boundary-title">
                <span aria-hidden="true">🛡</span>分析边界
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
                <span aria-hidden="true">👤</span>用同一套方法看你自己
              </h2>
              <div className="celeb-cta">
                <Link className="btn btn-primary" to="/chart/new"><span aria-hidden="true">📅</span>创建我的命盘</Link>
                <Link className="btn" to="/chart/demo"><span aria-hidden="true">›</span>打开我已有的命盘</Link>
                <p>上面这一整套——四柱、藏干十神、五行占比、大运时间轴——用的是同一个排盘引擎。排盘在你的浏览器本地完成，出生信息不上传服务器。</p>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </main>
  )
}
