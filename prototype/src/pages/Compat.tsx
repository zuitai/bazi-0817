// ============================================================
// 文件作用：合盘对比页（1:1 复刻旧项目 compatibility.html）
// 使用方：  路由 /compat
// 对外暴露：<Compat>
// 纪律：    compat-shell / breadcrumb / compat-head / compat-pickers / picker-field / swap-btn / compat-grid / chart-card / pillars / pillar / pillar-pair / compare-grid / compare-card 全部 1:1 复刻；
//           四柱 / 月令 / 五行条随所选人物联动（数据真源 mocks/compat.ts）；
//           柱区十神与对照卡依据用 shiShen 真算（天干五行阴阳推导），
//           不顶着「实算」招牌放错数据；总评分数为示意，徽标标「示例」；
//           左右下拉禁止选同一人（toast 提示）；
//           信息减负（2026-08-22 六律）：合盘总评卡前置到选择器之后（律四结论先行）；
//           每张命盘卡五行条收进 FoldNote 默认折叠（律三，展开可达功能不减）；
//           分析边界长文收进 FoldNote 默认折叠（律一/律三）
// ============================================================

import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  compatPeople, compatDimensions, compatResult,
  shiShen, GAN_ELEMENT, ZHI_ELEMENT,
  type CompatPerson,
} from '../mocks/compat'
import { Icon } from '../components/ui/Icon'
import { UnlockGuideModal } from '../components/ui/UnlockGuideModal'
import { Button } from '../components/ui/Button'
import { FoldNote } from '../components/ui/FoldNote'
import { toast } from '../components/ui/Toast'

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

/** 五行 → 着色类名（四柱大字与五行条共用，全部走 token 类） */
const elementClass = (e: string) =>
  e === '木' ? 'wood' : e === '火' ? 'fire' : e === '土' ? 'earth' : e === '金' ? 'metal' : 'water'

/** 取人物日主天干 */
const dayStemOf = (p: CompatPerson) => p.pillars.day.stem
/** 取人物日主全称，如「乙木」 */
const dmFullOf = (p: CompatPerson) => dayStemOf(p) + GAN_ELEMENT[dayStemOf(p)]
/** 取人物月令全称，如「申金」 */
const monthQiOf = (p: CompatPerson) => p.pillars.month.branch + ZHI_ELEMENT[p.pillars.month.branch]

/**
 * 六维雷达图：把「协调值」（0-100）按最大 100 映射为同心多边形半径，
 * 用 SVG + <polygon> 手绘，4 环中心网格 + 六角轴均等 + 满分外沿单独描边。
 * 六顶点外侧带维度短标签（全称见图例）。颜色走 brand green token。
 * 参数：dims = 六维数据条目；仅作结构倾向展示，不作判断依据。
 */
function RadarChart({ dims }: { dims: typeof compatDimensions }) {
  // 画布 / 几何常量：半径 R 对应满分 100，画布 300x260（两侧留白放顶点标签），中心 (cx,cy)
  const cx = 150
  const cy = 130
  const R = 88
  // 六维起始角从正上方 -90° 起，均分 60° 夹角
  const angle = (i: number) => ((i * 60 - 90) * Math.PI) / 180
  const pt = (i: number, r: number) => ({ x: cx + r * Math.cos(angle(i)), y: cy + r * Math.sin(angle(i)) })
  // 中心网格环：4 环即可——原来的第 5 环（r=1）与下方满分外沿重复描边，已去掉
  const rings = [0.2, 0.4, 0.6, 0.8]
  // 数据多边形顶点：value/100 映射半径，均等角分布
  const dataPoints = dims.map((d, i) => pt(i, (d.value / 100) * R)).map((p) => `${p.x},${p.y}`).join(' ')
  const maxPoints = dims.map((_, i) => pt(i, R)).map((p) => `${p.x},${p.y}`).join(' ')

  return (
    <svg
      viewBox="0 0 300 260"
      role="img"
      aria-label={`合盘协调度雷达图，六维：${dims.map((d) => `${d.label} ${d.value}分`).join('、')}`}
      className="w-full h-auto max-w-[320px] mx-auto"
    >
      {/* 中心 4 环网格（纸面描边，弱化视觉重量） */}
      {rings.map((r) => (
        <polygon
          key={r}
          points={dims.map((_, i) => pt(i, R * r)).map((p) => `${p.x},${p.y}`).join(' ')}
          fill="none"
          stroke="var(--green-line)"
          strokeWidth="1"
          opacity="0.5"
        />
      ))}
      {/* 6 根轴 */}
      {dims.map((_, i) => {
        const p = pt(i, R)
        return <line key={i} x1={cx} y1={cy} x2={p.x} y2={p.y} stroke="var(--green-line)" strokeWidth="1" opacity="0.5" />
      })}
      {/* 满分外沿 */}
      <polygon points={maxPoints} fill="none" stroke="var(--green-line)" strokeWidth="1" />
      {/* 数据面：绿色主 + 低透明纸面填充 */}
      <polygon points={dataPoints} fill="var(--green)" fillOpacity="0.16" stroke="var(--green)" strokeWidth="2" strokeLinejoin="round" />
      {/* 各维顶点圆点 */}
      {dims.map((d, i) => {
        const p = pt(i, (d.value / 100) * R)
        return <circle key={d.label} cx={p.x} cy={p.y} r="3" fill="var(--green)" />
      })}
      {/* 六顶点维度短标签（图例中可看全称与数值） */}
      {dims.map((d, i) => {
        const p = pt(i, R + 16)
        const anchor = p.x > cx + 4 ? 'start' : p.x < cx - 4 ? 'end' : 'middle'
        return (
          <text key={d.label} x={p.x} y={p.y} textAnchor={anchor} dominantBaseline="central" fontSize="12" fill="var(--ink-secondary)">
            {d.label.slice(0, 2)}
          </text>
        )
      })}
    </svg>
  )
}

export function Compat() {
  const [leftId, setLeftId] = useState('lin-yao')
  const [rightId, setRightId] = useState('partner')
  // 解锁引导弹窗开关（点锁定入口才打开；评分与总览数字始终可见）
  const [unlockOpen, setUnlockOpen] = useState(false)
  const isLocked = compatResult.locked

  const left = compatPeople.find((p) => p.id === leftId) || compatPeople[0]
  const right = compatPeople.find((p) => p.id === rightId) || compatPeople[1]

  /**
   * 下拉选人：左右两边禁止选同一人——命中时 toast 提示且不切换，
   * 避免出现「自己和自己合盘」的无效对比。
   */
  const pickSide = (side: 'left' | 'right', id: string) => {
    const otherId = side === 'left' ? rightId : leftId
    if (id === otherId) {
      toast.info('左右两边不能选同一个人，请换一位再对比')
      return
    }
    if (side === 'left') setLeftId(id)
    else setRightId(id)
  }

  const leftStem = dayStemOf(left)
  const rightStem = dayStemOf(right)
  const leftEl = GAN_ELEMENT[leftStem]
  const rightEl = GAN_ELEMENT[rightStem]

  const relationKey = relationMap[`${leftEl}${rightEl}`] || 'neutral'
  const frictionKey = `${leftEl}${rightEl}` in frictionText
    ? `${leftEl}${rightEl}`
    : [leftEl, rightEl].sort().join('')

  /** 单人命盘卡：四柱 / 日主 / 月令 / 出生 / 五行条全部随人物数据渲染 */
  const renderChart = (p: CompatPerson) => {
    const ps = p.pillars
    return (
      <section className="paper-card chart-card" aria-labelledby={`${p.id}-name`}>
        <div className="chart-card-head">
          <h2 id={`${p.id}-name`}>{p.name}</h2>
          <small>{p.role} · {p.theme}</small>
        </div>
        <div className="pillars">
          {[
            { label: '年柱', half: ps.year },
            { label: '月柱', half: ps.month },
            { label: '日柱', half: ps.day, day: true },
            { label: '时柱', half: ps.hour },
          ].map((pp) => (
            <div key={pp.label} className={`pillar${pp.day ? ' is-day' : ''}`}>
              <div className="pillar-label">{pp.label}</div>
              <div className="pillar-pair">
                <span className={elementClass(GAN_ELEMENT[pp.half.stem])}>{pp.half.stem}<small>{GAN_ELEMENT[pp.half.stem]}</small></span>
                <span className={elementClass(ZHI_ELEMENT[pp.half.branch])}>{pp.half.branch}<small>{ZHI_ELEMENT[pp.half.branch]}</small></span>
              </div>
              {/* 柱区十神：以本人日主为基准真算（日柱显示「日主」） */}
              <div className="pillar-god">{pp.day ? '日主' : shiShen(dayStemOf(p), pp.half.stem)}</div>
            </div>
          ))}
        </div>
        <dl className="chart-facts">
          <div className="fact"><dt>日主</dt><dd>{dmFullOf(p)}（{GAN_ELEMENT[dayStemOf(p)]}）</dd></div>
          <div className="fact"><dt>月令</dt><dd>{monthQiOf(p)}</dd></div>
          <div className="fact"><dt>出生</dt><dd>{p.birth}{p.place ? ` · ${p.place}` : ''}</dd></div>
          <div className="fact"><dt>主题</dt><dd>{p.theme}</dd></div>
        </dl>
        {/* 律三：五行条收进折叠块默认收起（展开可达，功能不减）——四柱与事实是本卡主体，
            五行占比属细节数据，不与其抢视觉权重 */}
        <FoldNote title="五行明细" className="element-fold">
          <div className="element-bars" aria-label="五行结构（示意占比）">
            {p.elements.map((r) => (
              <div className={`eb-row ${elementClass(r.e)}`} key={r.e}>
                <span>{r.e}</span>
                <span className="eb-track"><i className="eb-fill" style={{ width: `${r.v}%` }} /></span>
                <span className="eb-num">{r.v}%</span>
              </div>
            ))}
          </div>
        </FoldNote>
      </section>
    )
  }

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
            <select id="compat-left" value={leftId} onChange={(e) => pickSide('left', e.target.value)}>
              {compatPeople.map((p) => (
                <option key={p.id} value={p.id}>{p.name} · {dmFullOf(p)}日主 · {p.theme}</option>
              ))}
            </select>
          </div>
          <button className="swap-btn" type="button" aria-label="交换左右命盘" title="交换左右命盘" onClick={() => {
            const t = leftId
            setLeftId(rightId)
            setRightId(t)
          }}><Icon name="swap" /></button>
          <div className="picker-field">
            <label htmlFor="compat-right">右盘</label>
            <select id="compat-right" value={rightId} onChange={(e) => pickSide('right', e.target.value)}>
              {compatPeople.map((p) => (
                <option key={p.id} value={p.id}>{p.name} · {dmFullOf(p)}日主 · {p.theme}</option>
              ))}
            </select>
          </div>
        </div>

        {/* ===== 合盘总评（律四结论前置）：大分数 + 六维雷达图先于命盘原始数据出现，
             用户先拿到结论，再向下翻看两盘的结构明细（数据真源来自 mocks/compat） ===== */}
        <section className="paper-card panel" aria-labelledby="rating-title">
          <h2 className="panel-title flex items-center gap-2" id="rating-title">
            <Icon name="star" size={20} className="shrink-0 text-gold-text" />合盘总评
            {/* 分数与雷达数值为示意数据，徽标诚实标「示例」 */}
            <em className="tag-computed">示例</em>
          </h2>
          <div className="grid gap-6 md:grid-cols-[auto_1fr] items-center">
            {/* 大分数：视觉焦点 */}
            <div className="flex flex-col items-center gap-2 text-center md:pr-8">
              <span className="serif-title text-ink" data-rating-score>
                <span className="font-display text-display-figure leading-none">{compatResult.score}</span>
                <span className="text-lg text-ink-muted ml-1">分</span>
              </span>
              <span className="rounded-full bg-green-soft px-3 py-1 text-xs font-bold text-green" data-rating-level>
                {compatResult.level}
              </span>
              {/* 详细逐维解读上锁；评分与总览分数保留可见 */}
              {isLocked && (
                <Button variant="locked" size="sm" onClick={() => setUnlockOpen(true)} className="mt-2">
                  AI 深度解读（会员）
                </Button>
              )}
            </div>
            {/* 六维雷达图 + 图例 */}
            <div className="min-w-0">
              <RadarChart dims={compatDimensions} />
              <div className="mt-4 grid grid-cols-3 sm:grid-cols-6 gap-2 text-center">
                {compatDimensions.map((d) => (
                  <div key={d.label} className="flex flex-col items-center gap-1">
                    <span className="inline-block w-2 h-2 rounded-full bg-green" aria-hidden="true" />
                    <span className="text-2xs text-ink-secondary leading-tight">{d.label}</span>
                    <span className="text-3xs text-ink-muted">{d.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          {/* 律一/律三：分析边界长文（约 120 字）收进 FoldNote 默认折叠——本页唯一结构倾向免责，
              展开可达；避免大段灰字常驻正文流 */}
          <FoldNote title="分析边界" className="mt-4">
            <p>
              评分与雷达图是双方四柱、月令与五行结构做生克映射后的协调倾向，仅作结构性的参照，不用于判断「合不合」，不作预测，也不作为感情、关系或任何人生决策的依据。关系走向取决于现实里的沟通、选择与共同经营，同一组结构可以走成完全不同的两个人。
            </p>
          </FoldNote>
        </section>

        <div className="compat-grid">
          {renderChart(left)}
          {renderChart(right)}
        </div>

        <section className="paper-card panel" aria-labelledby="compare-title">
          <h2 className="panel-title" id="compare-title">
            <Icon name="heart" size={18} className="shrink-0 text-red" />结构对照
            {/* 本区依据（十神 / 月令）按天干地支生克关系真实推导，徽标保留「实算」 */}
            <em className="tag-computed">实算</em>
          </h2>
          <div className="compare-grid">
            <article className="paper-card compare-card">
              <h3 className="flex items-center gap-1.5"><Icon name="chat" size={16} />沟通节奏</h3>
              <p>{relationText[relationKey]}</p>
              {/* 十神真算：shiShen(me, other) 以 me 为日主参照系推导 other 的十神
                  （例：乙木日主见壬水＝正印，即 shiShen('乙','壬')） */}
              <p className="compare-basis">依据：左盘{dmFullOf(left)}、右盘{dmFullOf(right)}；以左盘为日主，右盘是「{shiShen(leftStem, rightStem)}」；以右盘为日主，左盘是「{shiShen(rightStem, leftStem)}」。</p>
            </article>
            <article className="paper-card compare-card">
              <h3 className="flex items-center gap-1.5"><Icon name="scale" size={16} />决策方式</h3>
              <p>左盘：{decisionText[leftEl]}<br />右盘：{decisionText[rightEl]}</p>
              <p className="compare-basis">依据：日主五行{leftEl}与{rightEl}的固有倾向；实际决策还取决于月令与十神组合，这里只给方向。</p>
            </article>
            <article className="paper-card compare-card">
              <h3 className="flex items-center gap-1.5"><Icon name="alert" size={16} />容易起摩擦的位置</h3>
              <p>{frictionText[frictionKey] || `月令环境不同（${monthQiOf(left)} vs ${monthQiOf(right)}），压力点通常出现在「各自觉得理所当然的默认值」上——先把默认值说出来，比猜对方的意图有效。`}</p>
              <p className="compare-basis">依据：日主五行 {leftEl}×{rightEl} 与月令 {monthQiOf(left)}×{monthQiOf(right)} 的结构对照。</p>
            </article>
          </div>
        </section>

        {/* 解锁引导弹窗（useOverlay 桥接 Esc / 外部点击 / 焦点陷阱） */}
        <UnlockGuideModal
          open={unlockOpen}
          onClose={() => setUnlockOpen(false)}
          featureName="AI 深度解读（会员）"
          benefit="结合双方大运与十神组合，给出六维的结构性建议"
        />
      </div>
    </main>
  )
}
