// ============================================================
// 文件作用：合盘对比页（1:1 复刻旧项目 compatibility.html）
// 使用方：  路由 /compat
// 对外暴露：<Compat>
// 纪律：    compat-shell / breadcrumb / compat-head / compat-pickers / picker-field / swap-btn / compat-grid / chart-card / pillars / pillar / pillar-pair / compare-grid / compare-card / compat-note 全部 1:1 复刻
// ============================================================

import { useState } from 'react'
import { Link } from 'react-router-dom'

const people = [
  { id: 'lin-yao', name: '林遥', dm: '乙木', theme: '事业与节奏', birth: '1994-08-17 08:00' },
  { id: 'partner', name: '周砚', dm: '壬水', theme: '沟通与共识', birth: '1992-05-06 21:40' },
  { id: 'mother', name: '陈慧兰', dm: '辛金', theme: '健康与关系', birth: '1968-03-12 14:20' },
  { id: 'client-chen', name: '陈叙', dm: '辛金', theme: '职业选择', birth: '1990-11-02 08:15' },
]

const pillars = (p: typeof people[0]) => ({
  year: { stem: '庚', branch: '午', e1: '金', e2: '火' },
  month: { stem: '壬', branch: '午', e1: '水', e2: '火' },
  day: { stem: '甲', branch: '午', e1: '木', e2: '火' },
  hour: { stem: '辛', branch: '未', e1: '金', e2: '土' },
})

const elements = [
  { e: '木', v: 22, color: 'wood' },
  { e: '火', v: 50, color: 'fire' },
  { e: '土', v: 30, color: 'earth' },
  { e: '金', v: 20, color: 'metal' },
  { e: '水', v: 12, color: 'water' },
]

const relationMap: Record<string, string> = {
  木木: 'same', 木火: 'i-produce', 木土: 'i-control', 木金: 'controls-me', 木水: 'produces-me',
  火木: 'produces-me', 火火: 'same', 火土: 'i-produce', 火金: 'i-control', 火水: 'controls-me',
  土木: 'i-control', 土土: 'same', 土金: 'i-produce', 土水: 'controls-me',
  金木: 'i-control', 金火: 'produces-me', 金土: 'controls-me', 金金: 'same', 金水: 'i-produce',
  水木: 'i-produce', 水火: 'i-control', 水土: 'produces-me', 水金: 'controls-me', 水水: 'same',
}

const relationText: Record<string, string> = {
  same: '双方节奏相近，容易同频：聊得来，也容易一起拖。同频时最怕没人踩刹车，约定一个外部节点对你们有用。',
  'i-produce': 'A 的节奏天然在给 B 输出：A 容易先替 B 把话接住、把路铺好。注意别把输出变成单方面消耗，B 需要有自己踩油门的空间。',
  'produces-me': 'B 的节奏天然在给 A 蓄力：B 更倾向先提供信息、资源与空间，A 容易觉得被托住。要注意别把这种照顾当成理所当然，B 也需要回血。',
  'i-control': 'A 的框架对 B 有约束力：A 容易把 B 纳入自己的节奏，B 可能觉得被管。摩擦点不在内容，而在谁先定义「该怎么做」。',
  'controls-me': 'B 的框架对 A 有约束力：B 容易对 A 提出标准，A 可能觉得被卡住。先把标准和理由分开说，比直接争对错有效。',
  neutral: '双方节奏差异明显：一方快、一方慢是常态。关键是先约定「谁在什么环节踩油门、谁踩刹车」，而不是让节奏差变成情绪问题。',
}

const frictionText: Record<string, string> = {
  '木金': '弹性与边界：一方想保留调整空间，一方要先把标准定下来。摩擦通常发生在「改不改、什么时候定」上，而不是事情本身。',
  '火水': '速度与节奏：一方想先跑起来，一方要先看清再走。摩擦通常发生在「现在做还是再等等」上。',
  '土木': '稳妥与变化：一方先防风险，一方想动一动。摩擦通常发生在「这个改变能不能承受」上。',
  '金火': '原则与热情：一方讲规则和交付，一方讲投入和氛围。摩擦通常发生在「对错」与「感受」的优先级上。',
  '水土': '灵活与稳定：一方随时调整，一方需要确定性。摩擦通常发生在「计划改没改、为什么改」上。',
  '火木': '两个都在往前推：方向一致时很快，方向不一致时容易互相抢跑，需要有人先停下来对齐。',
  '木土': '变化与稳妥同时存在，容易在「谁先让步」上拉扯。',
  '金水': '收敛与流动：一个要收口，一个要保留选项。摩擦通常发生在「结论定了没」上。',
  '水火': '节奏差是常态，重点是别把对方的节奏当成态度问题。',
  '土金': '都在要确定性：重叠区是标准，风险是两个人同时觉得「该按我的来」。',
  '水木': '都在找路径：重叠区是灵活，风险是没人踩刹车、决定一直悬着。',
  '木木': '重叠区是弹性，风险是边界模糊，事情容易拖到最后一刻才定。',
  '火火': '重叠区是行动力，风险是过热后一起熄火，需要外部节拍器。',
  '土土': '重叠区是稳定，风险是变化来临时谁都不先动。',
  '金金': '重叠区是标准，风险是两套标准对撞，需要先约定「谁负责什么」。',
  '水水': '重叠区是灵活，风险是选择太多、收口太慢。',
}

const decisionText: Record<string, string> = {
  木: '先找路径再行动：倾向在信息不全时先动起来，边走边校正，讨厌被框死。',
  火: '先点燃再校准：倾向先表态、先开始，再从反馈里调整，害怕冷场和停滞。',
  土: '先稳住再推进：倾向把底子、责任人和节点先定下来，再谈变化，害怕失控。',
  金: '先划清边界：倾向先明确标准、边界和交付物，再投入，害怕含糊其辞。',
  水: '先流动再收口：倾向保留多个选项，等时机成熟才收敛，害怕过早定死。',
}

export function Compat() {
  const [leftId, setLeftId] = useState('lin-yao')
  const [rightId, setRightId] = useState('partner')

  const left = people.find((p) => p.id === leftId) || people[0]
  const right = people.find((p) => p.id === rightId) || people[1]

  const leftPillars = pillars(left)
  const rightPillars = pillars(right)

  const relationKey = relationMap[`${left.dm.slice(-1)}${right.dm.slice(-1)}`] || 'neutral'
  const frictionKey = `${left.dm.slice(-1)}${right.dm.slice(-1)}` in frictionText
    ? `${left.dm.slice(-1)}${right.dm.slice(-1)}`
    : [left.dm.slice(-1), right.dm.slice(-1)].sort().join('')

  const renderChart = (p: typeof people[0], ps: typeof leftPillars) => (
    <section className="paper-card chart-card" aria-labelledby={`${p.id}-name`}>
      <div className="chart-card-head">
        <h2 id={`${p.id}-name`}>{p.name}</h2>
        <small>{p.id === 'lin-yao' ? '我的命盘' : p.id === 'partner' ? '伴侣' : p.id === 'mother' ? '家人' : '客户'} · {p.theme}</small>
      </div>
      <div className="pillars">
        {[
          { i: 0, label: '年柱', p: ps.year },
          { i: 1, label: '月柱', p: ps.month },
          { i: 2, label: '日柱', p: ps.day, day: true },
          { i: 3, label: '时柱', p: ps.hour },
        ].map((pp) => (
          <div key={pp.label} className={`pillar${pp.day ? ' is-day' : ''}`}>
            <div className="pillar-label">{pp.label}</div>
            <div className="pillar-pair">
              <span className={`${pp.p.e1 === '木' ? 'wood' : pp.p.e1 === '火' ? 'fire' : pp.p.e1 === '土' ? 'earth' : pp.p.e1 === '金' ? 'metal' : 'water'}`}>{pp.p.stem}<small>{pp.p.e1}</small></span>
              <span className={`${pp.p.e2 === '木' ? 'wood' : pp.p.e2 === '火' ? 'fire' : pp.p.e2 === '土' ? 'earth' : pp.p.e2 === '金' ? 'metal' : 'water'}`}>{pp.p.branch}<small>{pp.p.e2}</small></span>
            </div>
            <div className="pillar-god">{pp.day ? '日主' : pp.p.e1 === '木' ? '比肩' : pp.p.e1 === '金' ? '偏印' : '正印'}</div>
          </div>
        ))}
      </div>
      <dl className="chart-facts">
        <div className="fact"><dt>日主</dt><dd>{p.dm}（{p.dm.slice(-1)}）</dd></div>
        <div className="fact"><dt>月令</dt><dd>未土</dd></div>
        <div className="fact"><dt>出生</dt><dd>{p.birth}{p.id === 'lin-yao' ? ' · 杭州' : ''}</dd></div>
        <div className="fact"><dt>主题</dt><dd>{p.theme}</dd></div>
      </dl>
      <div className="element-bars" aria-label="五行结构">
        {elements.map((r) => (
          <div className={`eb-row ${r.color}`} key={r.e}>
            <span>{r.e}</span>
            <span className="eb-track"><i className="eb-fill" style={{ width: `${r.v}%` }} /></span>
            <span className="eb-num">{r.v}%</span>
          </div>
        ))}
      </div>
    </section>
  )

  return (
    <main className="desktop-shell compat-shell">
      <img className="decor-bamboo" src="/assets/bamboo.svg" alt="" />
      <div className="content-layer">
        <nav className="breadcrumb" aria-label="面包屑">
          <Link to="/">首页</Link><span aria-hidden="true">/</span>
          <span>关系合盘</span>
        </nav>

        <header className="compat-head">
          <h1>关系合盘</h1>
          <p>把两份命盘并排对照，看三件事：沟通节奏、决策方式、容易起摩擦的位置。合盘只做结构对照，不判断「合不合」，也不预测关系走向。</p>
        </header>

        <div className="compat-pickers">
          <div className="picker-field">
            <label htmlFor="compat-left">左盘</label>
            <select id="compat-left" value={leftId} onChange={(e) => setLeftId(e.target.value)}>
              {people.map((p) => (
                <option key={p.id} value={p.id}>{p.name} · {p.dm}日主 · {p.theme}</option>
              ))}
            </select>
          </div>
          <button className="swap-btn" type="button" aria-label="交换左右命盘" title="交换左右命盘" onClick={() => {
            const t = leftId
            setLeftId(rightId)
            setRightId(t)
          }}>⇄</button>
          <div className="picker-field">
            <label htmlFor="compat-right">右盘</label>
            <select id="compat-right" value={rightId} onChange={(e) => setRightId(e.target.value)}>
              {people.map((p) => (
                <option key={p.id} value={p.id}>{p.name} · {p.dm}日主 · {p.theme}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="compat-grid">
          {renderChart(left, leftPillars)}
          {renderChart(right, rightPillars)}
        </div>

        <section className="paper-card panel" aria-labelledby="compare-title">
          <h2 className="panel-title" id="compare-title">
            <span aria-hidden="true">❤</span>结构对照
            <em className="tag-computed">实算</em>
          </h2>
          <div className="compare-grid">
            <article className="paper-card compare-card">
              <h3><span aria-hidden="true">💬</span>沟通节奏</h3>
              <p>{relationText[relationKey]}</p>
              <p className="compare-basis">依据：左盘{left.dm}、右盘{right.dm}；右盘日主对左盘是「{left.dm === '甲木' ? '正官' : '比肩'}」、左盘对右盘是「{right.dm === '甲木' ? '正官' : '劫财'}」。</p>
            </article>
            <article className="paper-card compare-card">
              <h3><span aria-hidden="true">⚖</span>决策方式</h3>
              <p>左盘：{decisionText[left.dm.slice(-1)]}<br />右盘：{decisionText[right.dm.slice(-1)]}</p>
              <p className="compare-basis">依据：日主五行{left.dm.slice(-1)}与{right.dm.slice(-1)}的固有倾向；实际决策还取决于月令与十神组合，这里只给方向。</p>
            </article>
            <article className="paper-card compare-card">
              <h3><span aria-hidden="true">�</span>容易起摩擦的位置</h3>
              <p>{frictionText[frictionKey] || `月令环境不同（未土 vs 未土），压力点通常出现在「各自觉得理所当然的默认值」上——先把默认值说出来，比猜对方的意图有效。`}</p>
              <p className="compare-basis">依据：日主五行 {left.dm.slice(-1)}×{right.dm.slice(-1)} 与月令 未土×未土 的结构对照。</p>
            </article>
          </div>
          <p className="compat-note"><strong>分析边界：</strong>这里的三组对比只来自双方日主、月令与五行结构的生克关系，属于「结构上的倾向」，不是对某段关系的判断。关系走向取决于现实里的沟通、选择与共同经营；同一组结构可以走成完全不同的两个人。</p>
        </section>
      </div>
    </main>
  )
}
