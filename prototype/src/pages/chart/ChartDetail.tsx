// ============================================================
// 文件作用：盘面结果页（1:1 复刻旧项目 free-report.html 的结构、类名、装饰位）
// 使用方：  路由 /chart/:id
// 对外暴露：<ChartDetail>
// 纪律：    report-shell / decor-bamboo / report-layout / report-main / paper-card / panel / chart-panel / four-pillars / pillar-detail / luck-track / year-row / insight-card / report-aside / aside-card / evidence-list / boundary-list / chapter-list 全部 1:1 复刻
// ============================================================

import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from '../../components/ui/Toast'
import { mockChart, mockChartSecond } from '../../mocks/chartDetail'

// 两份示意盘面：示例用户 / 示例伙伴（原型演示，非 bazi-core 实算）
const charts = [mockChart, mockChartSecond]

export function ChartDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  // 切换命盘的当前索引；id 缺省时落回第一份
  const [activeIndex, setActiveIndex] = useState(0)
  const chart = charts[activeIndex] ?? charts[0]
  void id

  // 切换命盘：更新当前盘并在 url 参数上反映（chart/:id），示意盘只做切换提示
  const switchChart = (index: number) => {
    setActiveIndex(index)
    navigate(`/chart/${charts[index].id}`)
    toast.info(`已切换：${charts[index].ownerName}的示意盘面`)
  }

  const pillars = [
    { key: 'year', label: '年柱', p: chart.yearPillar, isDay: false },
    { key: 'month', label: '月柱', p: chart.monthPillar, isDay: false },
    { key: 'day', label: '日柱', p: chart.dayPillar, isDay: true },
    { key: 'hour', label: '时柱', p: chart.hourPillar, isDay: false },
  ]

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

              <div className="chart-actions">
                <Link className="btn btn-primary" data-action-report to="/chart/demo/report">
                  <span aria-hidden="true">📄</span>查看完整报告
                </Link>
                <button className="btn btn-gold" type="button" data-action-export onClick={() => toast.success('导出 PDF 已生成（原型演示）')}>
                  <span aria-hidden="true">⬇</span><span data-export-label>导出 PDF</span>
                </button>
                <button className="btn" type="button" data-action-edit onClick={() => toast.info('编辑功能待上线')}>
                  <span aria-hidden="true">✎</span>编辑命盘
                </button>
                <Link className="btn" to="/chart/new">
                  <span aria-hidden="true">＋</span>创建新命盘
                </Link>
                <Link className="btn" to="/chart/demo/chat">
                  <span aria-hidden="true">💬</span>就这张盘追问
                </Link>
              </div>

              <nav className="chart-people" data-chart-people aria-label="切换命盘">
                <span className="chart-people-label">切换：</span>
                <button type="button" className={`chart-person${activeIndex === 0 ? ' is-active' : ''}`} onClick={() => switchChart(0)} aria-pressed={activeIndex === 0}><b>示例用户</b><small>我的命盘 · 1990-06-15</small></button>
                <button type="button" className={`chart-person${activeIndex === 1 ? ' is-active' : ''}`} onClick={() => switchChart(1)} aria-pressed={activeIndex === 1}><b>示例伙伴</b><small>1992-09-08</small></button>
                <button type="button" className="chart-person is-add" onClick={() => navigate('/chart/new')}><b>＋</b><small>新建一份</small></button>
              </nav>
            </header>

            <section className="paper-card chart-panel" aria-labelledby="h-pillars">
              <h2 className="panel-title" id="h-pillars">
                <span aria-hidden="true">▤</span>四柱与十神
                <em className="tag-computed">实算</em>
              </h2>
              <div className="four-pillars" data-chart-pillars>
                {pillars.map((pp) => (
                  <div className={`pillar${pp.isDay ? ' active' : ''}`} key={pp.key}>
                    <span className="pillar-label">{pp.label}</span>
                    <span className="pillar-sub">{pp.p.stemWuxing}{pp.p.stem} · {pp.p.branchWuxing}{pp.p.branch}</span>
                    <span className="pillar-pair">
                      <span className={pp.p.stemWuxing === '木' ? 'wood' : pp.p.stemWuxing === '火' ? 'fire' : pp.p.stemWuxing === '土' ? 'earth' : pp.p.stemWuxing === '金' ? 'metal' : 'water'}>{pp.p.stem}</span>
                      <span className={pp.p.branchWuxing === '木' ? 'wood' : pp.p.branchWuxing === '火' ? 'fire' : pp.p.branchWuxing === '土' ? 'earth' : pp.p.branchWuxing === '金' ? 'metal' : 'water'}>{pp.p.branch}</span>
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
                        <td><span className="cell-muted">海中金</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="chart-note" data-chart-note>
                <p className="note-line">判断依据：天干地支按真太阳时校正后实算；日柱以当地 23:00 换日（夜子时），月柱以节气换月，年柱以立春换年。</p>
                <p className="note-line">喜用神流派（扶抑）：日主甲木生于午月，火旺木弱，喜印比（水、木）帮身，忌官杀（火、土）克泄。</p>
              </div>
            </section>

            <div className="chart-columns">
              <section className="paper-card panel" aria-labelledby="h-elements">
                <h2 className="panel-title" id="h-elements">
                  <span aria-hidden="true">🌿</span>五行结构
                  <em className="tag-computed">实算</em>
                </h2>
                <div className="element-figure-row">
                  <div className="el-ring" data-element-ring role="img" style={{ background: `conic-gradient(var(--wood) 0 ${chart.fiveElements.wood * 10}%, var(--fire) ${chart.fiveElements.wood * 10}% ${chart.fiveElements.wood * 10 + chart.fiveElements.fire * 10}%, var(--earth) ${chart.fiveElements.wood * 10 + chart.fiveElements.fire * 10}% ${chart.fiveElements.wood * 10 + chart.fiveElements.fire * 10 + chart.fiveElements.earth * 10}%, var(--metal) ${chart.fiveElements.wood * 10 + chart.fiveElements.fire * 10 + chart.fiveElements.earth * 10}% ${chart.fiveElements.wood * 10 + chart.fiveElements.fire * 10 + chart.fiveElements.earth * 10 + chart.fiveElements.metal * 10}%, var(--water) ${chart.fiveElements.wood * 10 + chart.fiveElements.fire * 10 + chart.fiveElements.earth * 10 + chart.fiveElements.metal * 10}% 100%)` }}>
                    <span className="el-ring-core" data-ring-core>
                      <b>{chart.dayMaster}木</b>
                      <small>日主偏弱</small>
                    </span>
                  </div>
                  <ul className="element-legend" data-element-legend>
                    <li className="element-row wood">
                      <span className="element-name"><i />木</span>
                      <span className="element-track"><span className="element-fill wood" style={{ width: `${chart.fiveElements.wood * 10}%`, color: 'var(--wood)' }} /></span>
                      <span className="element-figure"><b>{chart.fiveElements.wood}</b>分</span>
                    </li>
                    <li className="element-row fire">
                      <span className="element-name"><i />火</span>
                      <span className="element-track"><span className="element-fill fire" style={{ width: `${chart.fiveElements.fire * 10}%`, color: 'var(--fire)' }} /></span>
                      <span className="element-figure"><b>{chart.fiveElements.fire}</b>分</span>
                    </li>
                    <li className="element-row earth">
                      <span className="element-name"><i />土</span>
                      <span className="element-track"><span className="element-fill earth" style={{ width: `${chart.fiveElements.earth * 10}%`, color: 'var(--earth)' }} /></span>
                      <span className="element-figure"><b>{chart.fiveElements.earth}</b>分</span>
                    </li>
                    <li className="element-row metal">
                      <span className="element-name"><i />金</span>
                      <span className="element-track"><span className="element-fill metal" style={{ width: `${chart.fiveElements.metal * 10}%`, color: 'var(--metal)' }} /></span>
                      <span className="element-figure"><b>{chart.fiveElements.metal}</b>分</span>
                    </li>
                    <li className="element-row water">
                      <span className="element-name"><i />水</span>
                      <span className="element-track"><span className="element-fill water" style={{ width: `${chart.fiveElements.water * 10}%`, color: 'var(--water)' }} /></span>
                      <span className="element-figure"><b>{chart.fiveElements.water}</b>分</span>
                    </li>
                  </ul>
                </div>
                <div className="structure-note" data-element-note>
                  <ul className="structure-stats">
                    <li><b>2</b><span>五行分布数（≥3 视为偏旺）</span></li>
                    <li><b>偏弱</b><span>日主强弱判断</span></li>
                    <li><b>扶抑</b><span>喜用神流派（可在设置切换）</span></li>
                  </ul>
                  <p className="structure-read">日主甲木生于午月，火旺泄木；时干辛金正财透出，月干壬水偏印帮身，整体平衡偏弱。条形长度呈现结构层次，不是旺衰百分比。</p>
                  <details className="structure-rule">
                    <summary>加权规则说明</summary>
                    <p>天干各计一分，地支按藏干加权（月令加倍）；条形长度即得分比，不做吉凶推断。</p>
                  </details>
                  <p className="note-boundary">日主强弱只是结构判断，不等于固定性格；五行条形呈现结构层次，不能据此推导吉凶或具体事件。</p>
                </div>
              </section>

              <section className="paper-card panel" aria-labelledby="h-solar">
                <h2 className="panel-title" id="h-solar">
                  <span aria-hidden="true">⏱</span>排盘参数与真太阳时
                </h2>
                <dl className="param-list" data-solar-list>
                  <div className="param-row"><dt>出生日期</dt><dd>{chart.birthDate}</dd></div>
                  <div className="param-row"><dt>出生时间</dt><dd>{chart.birthTime}</dd></div>
                  <div className="param-row"><dt>性别</dt><dd>{chart.gender === 'male' ? '男' : '女'}</dd></div>
                  <div className="param-row"><dt>出生地</dt><dd>北京（GMT+8）</dd></div>
                  <div className="param-row"><dt>真太阳时</dt><dd>已开启 · 校正 -14 分钟</dd></div>
                  <div className="param-row"><dt>年界</dt><dd>立春换年</dd></div>
                  <div className="param-row"><dt>月界</dt><dd>节气换月</dd></div>
                  <div className="param-row"><dt>子时</dt><dd>夜子时（23:00–24:00 取次日日柱）</dd></div>
                </dl>
                <p className="param-note">规则快照随盘面保存，下次打开同一份命盘会按相同规则重算，结果一致；如需调整规则，回到创建命盘页修改后重排。</p>
              </section>
            </div>

            <section className="paper-card panel" data-luck-section aria-label="大运时间轴">
              <h2 className="panel-title">
                <span aria-hidden="true">⏳</span>大运时间轴
                <em className="tag-computed">实算</em>
              </h2>
              <p className="luck-meta">共 8 步，每步 10 年；当前在第 3 步（23–32 岁，乙酉），喜用神为水木，忌火土。</p>
              <ol className="luck-track">
                {chart.daYun.map((dy, i) => (
                  <li className={`luck-step${i === 2 ? ' is-current' : ''}`} key={i}>
                    <span className="luck-index">{i + 1} 步 · {dy.startAge}–{dy.endAge} 岁</span>
                    <span className="luck-pillar">
                      <span className={dy.stem === '甲' || dy.stem === '乙' ? 'wood' : dy.stem === '丙' || dy.stem === '丁' ? 'fire' : dy.stem === '戊' || dy.stem === '己' ? 'earth' : dy.stem === '庚' || dy.stem === '辛' ? 'metal' : 'water'}>{dy.stem}</span>
                      <span className={dy.branch === '寅' || dy.branch === '卯' ? 'wood' : dy.branch === '巳' || dy.branch === '午' ? 'fire' : dy.branch === '辰' || dy.branch === '戌' || dy.branch === '丑' || dy.branch === '未' ? 'earth' : dy.branch === '申' || dy.branch === '酉' ? 'metal' : 'water'}>{dy.branch}</span>
                    </span>
                    <span className="luck-god">{
                      dy.stem === '癸' ? '正印' : dy.stem === '甲' ? '比肩' : dy.stem === '乙' ? '劫财' : dy.stem === '丙' ? '食神' : dy.stem === '丁' ? '伤官' : dy.stem === '戊' ? '偏财' : dy.stem === '己' ? '正财' : dy.stem === '庚' ? '七杀' : '正官'
                    }</span>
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
                <span aria-hidden="true">📅</span>流年与当前大运
                <em className="tag-computed">实算</em>
              </h2>
              <p className="year-lede">当前大运：乙酉（23–32 岁）；流年丙午（2026）。</p>
              <p className="year-body">乙木比肩帮身，酉金正财当令；流年丙火食神透出，主表达与输出。这一段的重点是：把上半年铺开的事收成几个能交付的结果。</p>
              <h3 className="year-sub">近 6 年流年</h3>
              <ul className="year-list">
                {chart.liuNian.map((yn, i) => (
                  <li className={`year-row${i === 2 ? ' is-current' : ''}`} key={yn.year}>
                    <span className="year-num">{yn.year}</span>
                    <span className="year-pillar">
                      <span className={yn.stem === '甲' || yn.stem === '乙' ? 'wood' : yn.stem === '丙' || yn.stem === '丁' ? 'fire' : yn.stem === '戊' || yn.stem === '己' ? 'earth' : yn.stem === '庚' || yn.stem === '辛' ? 'metal' : 'water'}>{yn.stem}</span>
                      <span className={yn.branch === '寅' || yn.branch === '卯' ? 'wood' : yn.branch === '巳' || yn.branch === '午' ? 'fire' : yn.branch === '辰' || yn.branch === '戌' || yn.branch === '丑' || yn.branch === '未' ? 'earth' : yn.branch === '申' || yn.branch === '酉' ? 'metal' : 'water'}>{yn.branch}</span>
                    </span>
                    <span className="year-god">{
                      yn.stem === '甲' ? '比肩' : yn.stem === '乙' ? '劫财' : yn.stem === '丙' ? '食神' : yn.stem === '丁' ? '伤官' : yn.stem === '戊' ? '偏财' : yn.stem === '己' ? '正财' : yn.stem === '庚' ? '七杀' : yn.stem === '辛' ? '正官' : yn.stem === '壬' ? '偏印' : '正印'
                    }</span>
                    <span className="year-luck">{yn.summary}</span>
                  </li>
                ))}
              </ul>
              <p className="year-caveat">流年描述基于日主与流年天干地支的十神关系与冲合结果，不构成对具体事件的预测；趋势判断需结合大运与现实条件。</p>
            </section>

            <section className="insight-list" aria-label="结构洞察">
              <a className="insight-card" data-insight-strength href="/chart/demo/report?chapter=03">
                <span className="insight-symbol"><span aria-hidden="true">⛰</span></span>
                <div className="insight-copy">
                  <h2>核心优势</h2>
                  <p>印星与比肩同透，吸收与输出平衡：你能把外部信息消化成自己的东西，再用自己的语言讲出来。这是盘里最稳的部分。</p>
                  <span className="basis">依据：月干壬水偏印透出，日支午火食神当令。</span>
                </div>
                <span className="insight-arrow" aria-hidden="true">›</span>
              </a>
              <a className="insight-card" data-insight-tension href="/chart/demo/report?chapter=04">
                <span className="insight-symbol" style={{ color: 'var(--red)' }}><span aria-hidden="true">⚖</span></span>
                <div className="insight-copy">
                  <h2>反复出现的内在拉扯</h2>
                  <p>正官（庚金）与正印（壬水）同柱，容易在"我应该按规则做"和"我需要先想清楚"之间反复摆荡。知道这一点就能提前安排节奏。</p>
                  <span className="basis">依据：时干庚金正官、月干壬水正印。</span>
                </div>
                <span className="insight-arrow" aria-hidden="true">›</span>
              </a>
              <div className="insight-pair">
                <a className="insight-card" data-insight-reminder href="/chart/demo/report?chapter=02">
                  <span className="insight-symbol" style={{ color: 'var(--gold-text)' }}><span aria-hidden="true">☀</span></span>
                  <div className="insight-copy">
                    <h2>当前阶段的一条提醒</h2>
                    <p>流年丙火食神透出，输出通道打开：把上半年攒的东西写出来，比开新的摊子更划算。</p>
                    <span className="basis">依据：2026 丙午流年，食神当令。</span>
                  </div>
                </a>
                <a className="insight-card action" href="/chart/new">
                  <span className="insight-symbol"><span aria-hidden="true">＋</span></span>
                  <div className="insight-copy">
                    <h2>为家人或客户创建命盘</h2>
                    <p>填出生日期、时间与地点即可排盘，年度会员不限份数。已创建 4 份，都保存在你的账户里。</p>
                    <span className="basis">前往创建命盘</span>
                  </div>
                </a>
              </div>
            </section>
          </section>

          <aside className="report-aside">
            <section className="paper-card aside-card" aria-labelledby="h-evidence">
              <h2 className="aside-heading" id="h-evidence">
                <span aria-hidden="true">▤</span>判断依据
              </h2>
              <p className="aside-sub">每条结论对应命盘上的哪个事实，都列在这里，方便你逐项核对。</p>
              <div className="evidence-list" data-evidence-list>
                <div className="evidence-item">
                  <span className="evidence-glyph">甲</span>
                  <div>
                    <strong>日主：甲木，生于午月</strong>
                    <p>午月火旺泄木；月干壬水正印帮身；日支午火食神当令。</p>
                    <span className="evidence-tag">日主 / 月令</span>
                  </div>
                </div>
                <div className="evidence-item">
                  <span className="evidence-glyph">火</span>
                  <div>
                    <strong>五行分布：火旺木弱</strong>
                    <p>火 5 分最旺，木 2 分与水 1 分偏弱；土 3 / 金 2 居中。</p>
                    <span className="evidence-tag">五行 / 藏干加权</span>
                  </div>
                </div>
                <div className="evidence-item">
                  <span className="evidence-glyph">官</span>
                  <div>
                    <strong>十神：正官透出，规则感强</strong>
                    <p>时干庚金正官，月令藏丁火七杀；与正印同柱形成「官印相生」。</p>
                    <span className="evidence-tag">十神 / 月令</span>
                  </div>
                </div>
                <div className="evidence-item">
                  <span className="evidence-glyph">运</span>
                  <div>
                    <strong>当前大运：乙酉</strong>
                    <p>23–32 岁，比肩帮身 + 正财当令；输出与资源都在。</p>
                    <span className="evidence-tag">大运 / 起运岁数</span>
                  </div>
                </div>
              </div>
            </section>

            <section className="paper-card aside-card" aria-labelledby="h-boundary">
              <h2 className="aside-heading" id="h-boundary">
                <span aria-hidden="true">⚖</span>分析边界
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
                <span aria-hidden="true">📄</span>完整报告 10 章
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
                    <span aria-hidden="true">{ch.read ? '✓' : ch.current ? '◐' : '○'}</span>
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
                  <span aria-hidden="true">📖</span>继续阅读
                </Link>
                <small>「命盘」是实算出来的结构，「报告」是按章节展开的解读。年度会员已解锁全部 10 章与每月 20 次追问。</small>
              </div>
            </section>
          </aside>
        </div>

        <p className="disclaimer">
          <span aria-hidden="true">🛡</span>
          <span>所有命理内容仅供娱乐参考，不构成医疗、投资、法律或婚恋决策建议。</span>
        </p>
      </div>
    </main>
  )
}
