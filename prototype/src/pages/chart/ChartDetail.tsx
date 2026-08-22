// ============================================================
// 文件作用：盘面结果页（1:1 复刻旧项目 free-report.html 的结构、类名、装饰位）
// 使用方：  路由 /chart/:id
// 对外暴露：<ChartDetail>
// 纪律：    report-shell / decor-bamboo / report-layout / report-main / paper-card / panel / chart-panel / four-pillars / pillar-detail / luck-track / year-row / insight-card / report-aside / aside-card / evidence-list / boundary-list / chapter-list 全部 1:1 复刻
// 说明：    喜用神小结 / 五行解读 / 洞察卡 / 判断依据等分析文字全部从 chart mock 随盘读取，
//           切换示例伙伴后不会出现「乙木盘显示甲木分析」的自相矛盾；
//           当前展示哪份盘由 url 的 :id 唯一决定（刷新/直达不回第一份），切换只改路由不另存 state；
//           十神由 tenGodOf 按日主推算、纳音由 nayinOf 按 60 甲子查表，不再写死；
//           洞察卡用 <Link> 保持 SPA 导航（不用原生 <a> 造成整页刷新）；
//           「编辑命盘」跳创建页（与 ChartNew「可在命盘详情里编辑」的承诺闭环）
// ============================================================

import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from '../../components/ui/Toast'
import { Icon } from '../../components/ui/Icon'
import { mockChart, mockChartSecond, nayinOf, stemWuxing, tenGodOf, type ChartInsightItem } from '../../mocks/chartDetail'

// 两份示意盘面：示例用户 / 示例伙伴（原型演示，非 bazi-core 实算）
const charts = [mockChart, mockChartSecond]

/** 天干 → 五行色类名（wood/fire/earth/metal/water） */
function wuxingClass(ganzhi: string): string {
  const wx: Record<string, string> = { 木: 'wood', 火: 'fire', 土: 'earth', 金: 'metal', 水: 'water' }
  const stemWx: Record<string, string> = { 甲: '木', 乙: '木', 丙: '火', 丁: '火', 戊: '土', 己: '土', 庚: '金', 辛: '金', 壬: '水', 癸: '水' }
  const branchWx: Record<string, string> = { 寅: '木', 卯: '木', 巳: '火', 午: '火', 辰: '土', 戌: '土', 丑: '土', 未: '土', 申: '金', 酉: '金', 子: '水', 亥: '水' }
  return wx[stemWx[ganzhi] ?? branchWx[ganzhi] ?? ''] ?? ''
}

export function ChartDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  // url 是唯一真源：id 匹配哪份盘就展示哪份；未知 id 回落第一份（自己的盘列表，无静默顶替他人问题）
  const activeIndex = Math.max(0, charts.findIndex((c) => c.id === id))
  const chart = charts[activeIndex]

  // 切换命盘：只更新路由（activeIndex 由 url 派生），并给出轻提示
  const switchChart = (index: number) => {
    if (index === activeIndex) return
    navigate(`/chart/${charts[index].id}`)
    toast.info(`已切换：${charts[index].ownerName}的示意盘面`)
  }

  // 「编辑命盘」：与 ChartNew 页「之后想补时辰，可在命盘详情里编辑」的承诺对齐——直接去创建页
  const goEdit = () => navigate('/chart/new')

  const pillars = [
    { key: 'year', label: '年柱', p: chart.yearPillar, isDay: false },
    { key: 'month', label: '月柱', p: chart.monthPillar, isDay: false },
    { key: 'day', label: '日柱', p: chart.dayPillar, isDay: true },
    { key: 'hour', label: '时柱', p: chart.hourPillar, isDay: false },
  ]

  // 五行环的 conic-gradient 分段（分数 ×10 凑满 100%）
  const fe = chart.fiveElements
  const ringSegments = [
    { key: 'wood', val: fe.wood },
    { key: 'fire', val: fe.fire },
    { key: 'earth', val: fe.earth },
    { key: 'metal', val: fe.metal },
    { key: 'water', val: fe.water },
  ]
  let ringAcc = 0
  const ringStops = ringSegments.map((seg) => {
    const start = ringAcc
    ringAcc += seg.val * 10
    return `var(--${seg.key}) ${start}% ${ringAcc}%`
  })

  /** 渲染单张洞察卡（Link 承载卡片样式，保持 SPA 导航） */
  const renderInsightCard = (it: ChartInsightItem, extraClass = '') => (
    <Link className={`insight-card${extraClass ? ` ${extraClass}` : ''}`} key={it.key} to={`/chart/demo/report?chapter=${it.chapter}`}>
      {/* 洞察卡图标符号：mock 存 icon 名（mountain/scale/sun），渲染层统一 linear SVG（glyph 清零） */}
      <span className="insight-symbol" style={it.tone === 'red' ? { color: 'var(--red)' } : it.tone === 'gold' ? { color: 'var(--gold-text)' } : undefined}>
        <Icon name={it.symbol} />
      </span>
      <div className="insight-copy">
        <h2>{it.title}</h2>
        <p>{it.text}</p>
        <span className="basis">{it.basis}</span>
      </div>
      <span className="insight-arrow"><Icon name="arrow" size={18} /></span>
    </Link>
  )

  return (
    <main className="desktop-shell report-shell">
      <img className="decor-bamboo" src="/assets/bamboo.svg" alt="" />
      <div className="content-layer">
        <nav className="breadcrumb" aria-label="面包屑">
          <Link to="/">首页</Link><span aria-hidden="true">/</span>
          <span aria-current="page">我的命盘</span>
        </nav>

        <div className="report-layout">
          <section className="report-main">
            <header className="report-heading">
              <div className="title-line">
                <h1 className="report-title" data-chart-title>我的命盘</h1>
                <span className="seal" aria-hidden="true">命<br />盘</span>
              </div>
              <p className="chart-lede" data-chart-lede>
                这是一份示意盘面（{chart.birthDate} · {chart.birthTime} · {chart.gender === 'male' ? '男' : '女'}），
                实际产品中由 bazi-core 在浏览器本地实算，规则快照随盘面保存。
              </p>
              <div className="report-meta" data-chart-meta>
                <span>公历 {chart.birthDate}</span>
                <span className="divider" />
                <span>{chart.birthTime}</span>
                <span className="divider" />
                <span>{chart.gender === 'male' ? '男' : '女'} · 日主 {chart.dayMaster}</span>
                <span className="divider" />
                <span>规则：年界立春 · 月界节气 · 夜子时 · 真太阳时</span>
                <span className="access-state is-member" aria-label="年度会员">年度会员</span>
              </div>

              {/* 按钮主次：主 CTA（查看完整报告）保持实心墨绿独占首位；
                  导出 PDF 由金色降为中性描边，避免与主 CTA 抢视觉；
                  创建新命盘 / 就这张盘追问为低频动作，移到次行——
                  换行符 span 仅在桌面 flex 布局生效（basis-full 强制换行），
                  ≤767px 的网格布局下隐藏（hidden），不占网格格位 */}
              <div className="chart-actions">
                <Link className="btn btn-primary" data-action-report to="/chart/demo/report">
                  <Icon name="document" />查看完整报告
                </Link>
                <button className="btn" type="button" data-action-export onClick={() => toast.success('导出 PDF 已生成（原型演示）')}>
                  <Icon name="download" /><span data-export-label>导出 PDF</span>
                </button>
                <button className="btn" type="button" data-action-edit onClick={goEdit}>
                  <Icon name="edit" />编辑命盘
                </button>
                <span className="hidden md:block basis-full" aria-hidden="true" />
                <Link className="btn" to="/chart/new">
                  <Icon name="plus" size={15} />创建新命盘
                </Link>
                <Link className="btn" to="/chart/demo/chat">
                  <Icon name="chat" />就这张盘追问
                </Link>
              </div>

              <nav className="chart-people" data-chart-people aria-label="切换命盘">
                <span className="chart-people-label">切换：</span>
                <button type="button" className={`chart-person${activeIndex === 0 ? ' is-active' : ''}`} onClick={() => switchChart(0)} aria-pressed={activeIndex === 0}><b>示例用户</b><small>我的命盘 · 1990-06-15</small></button>
                {/* 切换按钮的日期从 mock 读取，不写死——避免与 birthDate 修正后同屏矛盾 */}
                <button type="button" className={`chart-person${activeIndex === 1 ? ' is-active' : ''}`} onClick={() => switchChart(1)} aria-pressed={activeIndex === 1}><b>示例伙伴</b><small>{charts[1].birthDate}</small></button>
                <button type="button" className="chart-person is-add" onClick={() => navigate('/chart/new')}><b className="self-center"><Icon name="plus" size={13} /></b><small>新建一份</small></button>
              </nav>
            </header>

            <section className="paper-card chart-panel" aria-labelledby="h-pillars">
              <h2 className="panel-title" id="h-pillars">
                <Icon name="method-structure" />四柱与十神
                <em className="tag-computed">实算</em>
              </h2>
              <div className="four-pillars" data-chart-pillars>
                {pillars.map((pp) => (
                  <div className={`pillar${pp.isDay ? ' active' : ''}`} key={pp.key}>
                    <span className="pillar-label">{pp.label}</span>
                    <span className="pillar-sub">{pp.p.stemWuxing}{pp.p.stem} · {pp.p.branchWuxing}{pp.p.branch}</span>
                    <span className="pillar-pair">
                      <span className={wuxingClass(pp.p.stem)}>{pp.p.stem}</span>
                      <span className={wuxingClass(pp.p.branch)}>{pp.p.branch}</span>
                    </span>
                    <span className="pillar-star">{pp.p.tenGod}</span>
                  </div>
                ))}
              </div>
              <div className="detail-scroll" tabIndex={0} role="group" aria-label="四柱明细表格，窄屏可横向滑动">
                <table className="pillar-detail" data-pillar-detail>
                  <caption>四柱 · 藏干 · 十神 · 纳音（藏干按本气→中气→余气排列）</caption>
                  <thead>
                    <tr>
                      <th scope="col">柱位</th>
                      <th scope="col">天干</th>
                      <th scope="col">地支</th>
                      <th scope="col">藏干</th>
                      <th scope="col">十神</th>
                      <th scope="col">纳音</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pillars.map((pp) => (
                      <tr key={pp.key}>
                        <th scope="row">{pp.label}</th>
                        <td><span className="cell-ganzhi">{pp.p.stem}</span><br /><span className="text-ink-muted">{pp.p.stemWuxing}</span></td>
                        <td><span className="cell-ganzhi">{pp.p.branch}</span><br /><span className="text-ink-muted">{pp.p.branchWuxing}</span></td>
                        <td>
                          <span className="hidden-stems">
                            {pp.p.hidden.map((h, idx) => (
                              <span className={`hidden-stem${idx === 0 ? ' is-main' : ''}`} key={idx}>
                                <b>{h}</b><span>{idx === 0 ? '本气' : idx === 1 ? '中气' : '余气'}</span><i>·</i>
                              </span>
                            ))}
                          </span>
                        </td>
                        <td><span className={pp.isDay ? 'cell-self' : 'cell-muted'}>{pp.p.tenGod}</span></td>
                        {/* 纳音按 60 甲子逐柱查表，不再全列写死「海中金」 */}
                        <td><span className="cell-muted">{nayinOf(pp.p.stem, pp.p.branch)}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="chart-note" data-chart-note>
                <p className="note-line">判断依据：天干地支按真太阳时校正后实算；日柱以当地 23:00 换日（夜子时），月柱以节气换月，年柱以立春换年。</p>
                {/* 喜用神小结随盘读取（乙木盘显示乙木的分析文字） */}
                <p className="note-line">{chart.summaryNote}</p>
              </div>
            </section>

            <div className="chart-columns">
              <section className="paper-card panel" aria-labelledby="h-elements">
                <h2 className="panel-title" id="h-elements">
                  <Icon name="leaf" />五行结构
                  <em className="tag-computed">实算</em>
                </h2>
                <div className="element-figure-row">
                  <div className="el-ring" data-element-ring role="img" aria-label={`五行分布示意：木 ${fe.wood} 分、火 ${fe.fire} 分、土 ${fe.earth} 分、金 ${fe.metal} 分、水 ${fe.water} 分`} style={{ background: `conic-gradient(${ringStops.join(',')})` }}>
                    <span className="el-ring-core" data-ring-core>
                      {/* 日主天干 + 五行（按天干五行映射，不写死某一行） */}
                      <b>{chart.dayMaster}{{ 木: '木', 火: '火', 土: '土', 金: '金', 水: '水' }[stemWuxing(chart.dayMaster)]}</b>
                      <small>日主{chart.structureStats.strengthLabel}</small>
                    </span>
                  </div>
                  <ul className="element-legend" data-element-legend>
                    {ringSegments.map((seg) => (
                      <li className={`element-row ${seg.key}`} key={seg.key}>
                        <span className="element-name"><i />{{ wood: '木', fire: '火', earth: '土', metal: '金', water: '水' }[seg.key]}</span>
                        <span className="element-track"><span className={`element-fill ${seg.key}`} style={{ width: `${seg.val * 10}%`, color: `var(--${seg.key})` }} /></span>
                        <span className="element-figure"><b>{seg.val}</b>分</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="structure-note" data-element-note>
                  <ul className="structure-stats">
                    <li><b>{chart.structureStats.count}</b><span>五行分布数（≥3 视为偏旺）</span></li>
                    <li><b>{chart.structureStats.strengthLabel}</b><span>日主强弱判断</span></li>
                    <li><b>{chart.structureStats.schoolLabel}</b><span>喜用神流派（可在设置切换）</span></li>
                  </ul>
                  {/* 五行整体解读随盘读取 */}
                  <p className="structure-read">{chart.structureRead}</p>
                  <details className="structure-rule">
                    <summary>加权规则说明</summary>
                    <p>天干各计一分，地支按藏干加权（月令加倍）；条形长度即得分比，不做吉凶推断。</p>
                  </details>
                  <p className="note-boundary">日主强弱只是结构判断，不等于固定性格；五行条形呈现结构层次，不能据此推导吉凶或具体事件。</p>
                </div>
              </section>

              <section className="paper-card panel" aria-labelledby="h-solar">
                <h2 className="panel-title" id="h-solar">
                  <Icon name="clock" className="text-ink-secondary" />排盘参数与真太阳时
                </h2>
                <dl className="param-list" data-solar-list>
                  <div className="param-row"><dt>出生日期</dt><dd>{chart.birthDate}</dd></div>
                  <div className="param-row"><dt>出生时间</dt><dd>{chart.birthTime}</dd></div>
                  <div className="param-row"><dt>性别</dt><dd>{chart.gender === 'male' ? '男' : '女'}</dd></div>
                  <div className="param-row"><dt>出生地</dt><dd>{chart.birthPlace}</dd></div>
                  <div className="param-row"><dt>真太阳时</dt><dd>{chart.trueSolarNote}</dd></div>
                  <div className="param-row"><dt>年界</dt><dd>立春换年</dd></div>
                  <div className="param-row"><dt>月界</dt><dd>节气换月</dd></div>
                  <div className="param-row"><dt>子时</dt><dd>夜子时（23:00–24:00 取次日日柱）</dd></div>
                </dl>
                <p className="param-note">规则快照随盘面保存，下次打开同一份命盘会按相同规则重算，结果一致；如需调整规则，回到创建命盘页修改后重排。</p>
              </section>
            </div>

            <section className="paper-card panel" data-luck-section aria-label="大运时间轴">
              <h2 className="panel-title">
                <Icon name="clock" className="text-ink-secondary" />大运时间轴
                <em className="tag-computed">实算</em>
              </h2>
              {/* 大运导语随盘读取 */}
              <p className="luck-meta">{chart.luckMeta}</p>
              <ol className="luck-track">
                {chart.daYun.map((dy, i) => (
                  <li className={`luck-step${i === 2 ? ' is-current' : ''}`} key={i}>
                    <span className="luck-index">{i + 1} 步 · {dy.startAge}–{dy.endAge} 岁</span>
                    <span className="luck-pillar">
                      <span className={wuxingClass(dy.stem)}>{dy.stem}</span>
                      <span className={wuxingClass(dy.branch)}>{dy.branch}</span>
                    </span>
                    {/* 大运天干的十神按当前盘日主推算，不再写死甲木视角 */}
                    <span className="luck-god">{tenGodOf(chart.dayMaster, dy.stem)}</span>
                    <span className="luck-age">{dy.summary}</span>
                    <span className="luck-years">{dy.startAge}–{dy.endAge} 岁</span>
                    {i === 2 ? <em className="tag-now">现在</em> : null}
                  </li>
                ))}
              </ol>
              <p className="luck-note">大运只列干支与时间区间；每一步是否有利要结合整张盘与现实条件判断，本页不评价。</p>
            </section>

            <section className="paper-card panel" data-year-section aria-label="流年与当前大运">
              <h2 className="panel-title">
                <Icon name="calendar" />流年与当前大运
                <em className="tag-computed">实算</em>
              </h2>
              {/* 流年导语与解读随盘读取 */}
              <p className="year-lede">{chart.yearLede}</p>
              <p className="year-body">{chart.yearBody}</p>
              <h3 className="year-sub">近 6 年流年</h3>
              <ul className="year-list">
                {chart.liuNian.map((yn, i) => (
                  <li className={`year-row${i === 2 ? ' is-current' : ''}`} key={yn.year}>
                    <span className="year-num">{yn.year}</span>
                    <span className="year-pillar">
                      <span className={wuxingClass(yn.stem)}>{yn.stem}</span>
                      <span className={wuxingClass(yn.branch)}>{yn.branch}</span>
                    </span>
                    {/* 流年天干的十神按当前盘日主推算 */}
                    <span className="year-god">{tenGodOf(chart.dayMaster, yn.stem)}</span>
                    <span className="year-luck">{yn.summary}</span>
                  </li>
                ))}
              </ul>
              <p className="year-caveat">流年描述基于日主与流年天干地支的十神关系与冲合结果，不构成对具体事件的预测；趋势判断需结合大运与现实条件。</p>
            </section>

            {/* 结构洞察卡：文案与依据随盘读取；<Link> 保持 SPA 导航 */}
            <section className="insight-list" aria-label="结构洞察">
              {chart.insightsMain.map((it) => renderInsightCard(it))}
              <div className="insight-pair">
                {renderInsightCard(chart.insightReminder)}
                <Link className="insight-card action" to="/chart/new">
                  <span className="insight-symbol"><Icon name="plus" /></span>
                  <div className="insight-copy">
                    <h2>为家人或客户创建命盘</h2>
                    <p>填出生日期、时间与地点即可排盘，年度会员不限份数。已创建 4 份，都保存在你的账户里。</p>
                    <span className="basis">前往创建命盘</span>
                  </div>
                </Link>
              </div>
            </section>
          </section>

          <aside className="report-aside">
            <section className="paper-card aside-card" aria-labelledby="h-evidence">
              <h2 className="aside-heading" id="h-evidence">
                <Icon name="document" />判断依据
              </h2>
              <p className="aside-sub">每条结论对应命盘上的哪个事实，都列在这里，方便你逐项核对。</p>
              {/* 判断依据列表随盘读取 */}
              <div className="evidence-list" data-evidence-list>
                {chart.evidenceItems.map((item) => (
                  <div className="evidence-item" key={item.title}>
                    <span className="evidence-glyph">{item.glyph}</span>
                    <div>
                      <strong>{item.title}</strong>
                      <p>{item.detail}</p>
                      <span className="evidence-tag">{item.tag}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="paper-card aside-card" aria-labelledby="h-boundary">
              <h2 className="aside-heading" id="h-boundary">
                <Icon name="scale" />分析边界
              </h2>
              <p className="aside-sub">这一页能给出什么、不能给出什么，我们写在明面上。</p>
              <ul className="boundary-list" data-boundary-list>
                <li><strong>日主强弱</strong>只是结构判断，不等于固定性格；不能据此推导吉凶或具体事件。</li>
                <li><strong>五行条形</strong>呈现结构层次，不是旺衰百分比；条形最短的未必是最弱，要结合藏干加权看。</li>
                <li><strong>大运 / 流年</strong>只列干支与时间区间，每一步是否有利要结合整张盘与现实条件判断，本页不评价。</li>
                <li>本页不给出医疗、投资、法律、婚恋建议；命理分析仅供娱乐参考。</li>
              </ul>
            </section>

            <section className="paper-card aside-card chapter-panel" aria-labelledby="h-chapters">
              <h2 className="aside-heading" id="h-chapters">
                <Icon name="document" />完整报告 10 章
              </h2>
              <p className="aside-sub" data-chapter-progress>已读 6 / 10 章 · 停在第 07 章「财富与资源管理」</p>
              <div className="chapter-list" data-chapter-list>
                {[
                  { no: '01', name: '命盘结构总览', time: '2026-07-22', read: true },
                  { no: '02', name: '当前状态与节奏', time: '2026-07-22', read: true },
                  { no: '03', name: '优势与天赋分析', time: '2026-07-23', read: true },
                  { no: '04', name: '挑战与盲点提示', time: '2026-07-24', read: true },
                  { no: '05', name: '事业与价值实现', time: '2026-07-25', read: true },
                  { no: '06', name: '关系与人际互动', time: '2026-07-25', read: true },
                  { no: '07', name: '财富与资源管理', time: '2026-07-25', read: false, current: true },
                  { no: '08', name: '健康与精力管理', time: '', read: false },
                  { no: '09', name: '未来趋势与机会', time: '', read: false },
                  { no: '10', name: '个性化行动清单', time: '', read: false },
                ].map((ch) => (
                  <Link
                    className={`chapter-row${ch.current ? ' is-current' : ''}${ch.read ? ' is-read' : ''}`}
                    key={ch.no}
                    to={`/chart/demo/report?chapter=${ch.no}`}
                  >
                    <span aria-hidden="true">
                      {ch.read ? <Icon name="check" /> : ch.current ? <Icon name="clock" /> : <Icon name="circle" />}
                    </span>
                    <span>
                      <strong>{ch.no} · {ch.name}</strong>
                      <div style={{ fontSize: 'var(--text-3xs)', color: 'var(--ink-muted)' }}>{ch.time || '未读'}</div>
                    </span>
                    <em>{ch.read ? '已读' : ch.current ? '在读' : '未读'}</em>
                  </Link>
                ))}
              </div>
              <div className="chapter-foot">
                <Link className="btn btn-primary" to="/chart/demo/report">
                  <Icon name="book" />继续阅读
                </Link>
                <small>「命盘」是实算出来的结构，「报告」是按章节展开的解读。年度会员已解锁全部 10 章与每月 20 次追问。</small>
              </div>
            </section>
          </aside>
        </div>

        <p className="disclaimer">
          <Icon name="shield" />
          <span>所有命理内容仅供娱乐参考，不构成医疗、投资、法律或婚恋决策建议。</span>
        </p>
      </div>
    </main>
  )
}
