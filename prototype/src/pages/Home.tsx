// ============================================================
// 文件作用：首页（1:1 复刻旧项目 index.html 的结构、类名、装饰位）
// 使用方：  路由 /
// 对外暴露：<Home>
// 纪律：    resume-strip / resume-card / home-hero / hero-grid / chart-card / chart-elements / chart-basis / journey / topic-section / home-topic / learning-entry / trust-section / review-card / home-bottom / sample-report / method-flow 全部 1:1 复刻
// ============================================================

import { Link } from 'react-router-dom'

const celebrities = [
  { id: 'mao-zedong', name: '毛泽东', field: '政治', ganzhi: '丁卯 · 癸丑 · 丁未 · 壬寅' },
  { id: 'curie', name: '居里夫人', field: '科学', ganzhi: '丁亥 · 辛亥 · 癸巳 · 己未' },
  { id: 'aang-sang', name: '安重根', field: '义士', ganzhi: '己卯 · 甲戌 · 庚午 · 己卯' },
  { id: 'wang-xizhi', name: '王羲之', field: '书法', ganzhi: '癸酉 · 壬戌 · 丁未 · 癸卯' },
  { id: 'tsai-chin', name: '蔡元培', field: '教育', ganzhi: '丁未 · 丙午 · 壬申 · 丁未' },
]

const reviewList = [
  {
    who: '沈 · 杭州',
    date: '2026-07-19',
    tag: '年度会员',
    text: '第 04 章写我容易把「先答应下来」当成解决问题，看到那段停了很久。后面给的做法是先复述对方需求再回复，照着做了三周，确实少了两次返工。',
  },
  {
    who: '李 · 成都',
    date: '2026-07-11',
    tag: '完整报告',
    text: '买之前担心是那种什么都往好处说的东西。结果第 02 章直接写了这类结构常见的失手场景，还标了是从哪个干支、哪个月令看出来的，我能自己核对，这点让我愿意继续用。',
  },
  {
    who: '周 · 南京',
    date: '2026-06-28',
    tag: '年度会员',
    text: '每天早上看一眼今日指引，两分钟。不是「今天别出门」那种话，是提醒我这几天适合收尾、不适合开新摊子。连着记了一个月，反倒觉得记录本身最有用。',
  },
]

const chapters = [
  { no: '05', title: '事业与价值实现', state: '已读 · 2026-07-22' },
  { no: '06', title: '关系与人际互动', state: '已读 · 2026-07-25' },
  { no: '07', title: '财富与资源管理', state: '读到这里 · 继续', current: true },
  { no: '08', title: '健康与精力管理', state: '10 章全部已解锁' },
]

export function Home() {
  return (
    <div>
      {/* ============ 会员回归条带 ============ */}
      <section className="shell resume-strip" aria-labelledby="resume-title">
        <div className="paper-card resume-card">
          <div className="resume-identity">
            <span className="resume-avatar" aria-hidden="true">林</span>
            <div className="resume-identity-copy">
              <strong id="resume-title">欢迎回来，林遥</strong>
              <p>
                <span data-today-date>2026 年 7 月 26 日</span>
                <span className="resume-ganzhi" data-today-ganzhi>辛丑日</span>
              </p>
            </div>
            <span className="resume-plan">年度会员 · 有效期至 2027-07-24</span>
          </div>
          <div className="resume-links">
            <Link className="resume-link" to="/daily">
              <span className="resume-link-icon"><span aria-hidden="true">🌿</span></span>
              <span className="resume-link-copy">
                <strong>今日指引</strong>
                <small>今天的节奏提示已更新，两分钟看完</small>
              </span>
              <span className="resume-link-arrow" aria-hidden="true">›</span>
            </Link>
            <Link className="resume-link" to="/chart/demo/report">
              <span className="resume-link-icon"><span aria-hidden="true">📄</span></span>
              <span className="resume-link-copy">
                <strong>继续读报告</strong>
                <small>停在第 07 章 · 财富与资源管理</small>
                <span className="resume-progress" role="img" aria-label="已读 6 章，共 10 章"><i style={{ width: '60%' }} /></span>
              </span>
              <span className="resume-link-arrow" aria-hidden="true">›</span>
            </Link>
            <Link className="resume-link" to="/me">
              <span className="resume-link-icon"><span aria-hidden="true">✓</span></span>
              <span className="resume-link-copy">
                <strong>连续 31 天</strong>
                <small>本月已记录 26 天，在我的空间查看</small>
              </span>
              <span className="resume-link-arrow" aria-hidden="true">›</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ============ Hero 区 ============ */}
      <section className="home-hero">
        <img className="decor-bamboo" src="/assets/bamboo.svg" alt="" />
        <img className="decor-mountains" src="/assets/mountains.svg" alt="" />
        <div className="shell hero-grid content-layer">
          <div className="hero-copy">
            <h1 className="display-title">
              <span className="title-line-part">看见你的模式，</span>
              <br />
              <span className="title-line-part">理解人生节律</span>
            </h1>
            <p className="hero-lead">知命 Clarity 将传统四柱结构与现代分析方法结合，把复杂的命理结构，转化为清晰、可核对、可执行的人生洞察。</p>
            <div className="hero-actions">
              <Link className="btn btn-primary" to="/chart/new">
                <span aria-hidden="true">�</span>创建新命盘
              </Link>
              <Link className="btn btn-gold is-member-only" to="/chart/demo">
                <span aria-hidden="true">📄</span>打开我的命盘
              </Link>
            </div>
            <div className="trust-note hero-trust">
              <span className="icon" aria-hidden="true">🛡</span>
              排盘在你的浏览器本地完成，出生信息不上传服务器
            </div>
          </div>

          <section className="paper-card chart-card" id="chart" data-celebrity-carousel tabIndex={0} aria-roledescription="carousel" aria-label="名人参考命盘轮播">
            <div className="section-heading">
              <span className="celebrity-heading-copy">
                <strong className="chart-title" data-celebrity-title>毛泽东 · 命盘</strong>
                <small data-celebrity-subtitle>历史人物的四柱结构，出生时刻据史料推定</small>
              </span>
              <span className="celebrity-carousel-tools">
                <span className="chart-status" data-celebrity-status data-short-status="—">名人命盘</span>
                <span className="carousel-controls">
                  <button className="carousel-control" type="button" aria-label="上一位名人命盘">‹</button>
                  <button className="carousel-control" type="button" aria-label="暂停自动轮播" aria-pressed="false">Ⅱ</button>
                  <button className="carousel-control" type="button" aria-label="下一位名人命盘">›</button>
                </span>
              </span>
            </div>
            <div className="chart-slide" data-celebrity-slide aria-live="polite">
              <div className="chart-body">
                <div className="four-pillars" data-celebrity-pillars>
                  <div className="pillar">
                    <span className="pillar-label">年柱</span>
                    <span className="pillar-pair"><span className="metal">癸</span><span className="metal">酉</span></span>
                    <span className="pillar-star">偏印</span>
                  </div>
                  <div className="pillar">
                    <span className="pillar-label">月柱</span>
                    <span className="pillar-pair"><span className="water">壬</span><span className="metal">戌</span></span>
                    <span className="pillar-star">正印</span>
                  </div>
                  <div className="pillar active">
                    <span className="pillar-label">日柱</span>
                    <span className="pillar-pair"><span className="metal">丁</span><span className="earth">未</span></span>
                    <span className="pillar-star">日主</span>
                  </div>
                  <div className="pillar">
                    <span className="pillar-label">时柱</span>
                    <span className="pillar-pair"><span className="water">壬</span><span className="water">寅</span></span>
                    <span className="pillar-star">正印</span>
                  </div>
                </div>
                <div className="chart-elements">
                  <span className="element-strip-label">五行构成</span>
                  <div className="element-strip">
                    <div className="element-ring" data-celebrity-ring role="img" data-summary={`木\n偏弱`} style={{ background: 'conic-gradient(var(--wood) 0 28%, var(--fire) 28% 50%, var(--earth) 50% 72%, var(--metal) 72% 88%, var(--water) 88% 100%)' }} />
                    <ul className="element-legend" data-celebrity-legend>
                      {[
                        { key: 'wood', val: 18, max: 22 },
                        { key: 'fire', val: 22, max: 22, strong: true },
                        { key: 'earth', val: 22, max: 22, strong: true },
                        { key: 'metal', val: 16, max: 22 },
                        { key: 'water', val: 12, max: 22 },
                      ].map((e) => (
                        <li className={`element-legend-row${e.strong ? ' is-strongest' : ''} ${e.key}`} key={e.key}>
                          <span className="element-legend-name">{e.key === 'wood' ? '木' : e.key === 'fire' ? '火' : e.key === 'earth' ? '土' : e.key === 'metal' ? '金' : '水'}</span>
                          <span className="element-legend-value">{e.val}%</span>
                          <span className="element-legend-meter"><i style={{ width: `${(e.val / e.max) * 100}%` }} /></span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <p className="chart-verdict" data-celebrity-copy>印星成势，吸收多于输出；火土得用，把握住表达节奏是这一生的功课。</p>
                </div>
              </div>
              <div className="chart-footer">
                <span className="carousel-dots" data-celebrity-dots role="group" aria-label="选择名人命盘">
                  {celebrities.map((c, i) => (
                    <button key={c.id} className={`carousel-dot${i === 0 ? ' is-active' : ''}`} aria-label={`第 ${i + 1} 位 ${c.name}`} />
                  ))}
                </span>
                <Link className="btn btn-small" data-celebrity-link to={`/celebrity/${celebrities[0].id}`}>
                  查看完整命盘 <span aria-hidden="true">›</span>
                </Link>
              </div>
            </div>
            <details className="chart-basis">
              <summary>五行判断依据与出生数据</summary>
              <div className="chart-basis-body">
                <p>判断依据：天干各计一分，地支按藏干加权，月令加倍。条形长度呈现结构层次，不是旺衰百分比。</p>
                <p data-celebrity-basis>1893-12-26 · 出生时刻据史料推定为辰时（07:00–09:00）。本盘仅作结构展示，真实工程由 bazi-core 在浏览器本地实算。</p>
                <p data-celebrity-source>史料出处：《毛泽东年谱（1893-1949）》中央文献出版社，2013。</p>
              </div>
            </details>
          </section>
        </div>
      </section>

      {/* ============ 一份完整报告是怎么来的 ============ */}
      <section className="shell journey" aria-label="一份完整报告是怎么来的">
        <div className="journey-grid">
          <div className="journey-step"><span className="journey-no">1</span><div><strong>填写出生信息</strong><small>一页填完，约 1 分钟</small></div></div>
          <div className="journey-step"><span className="journey-no">2</span><div><strong>看到你的四柱</strong><small>日主、月令与五行，在本地实时算出</small></div></div>
          <div className="journey-step"><span className="journey-no">3</span><div><strong>阅读完整报告</strong><small>按章节展开，每条结论标注判断依据</small></div></div>
          <Link className="journey-step paid" to="/pricing"><span className="journey-no">4</span><div><strong>解锁完整 10 章报告</strong><small>含 10 章正文、PDF 导出与每月 20 次追问</small></div></Link>
        </div>
      </section>

      {/* ============ 完整报告覆盖的主题 + 学习中心入口 ============ */}
      <section className="shell topic-section">
        <div className="topic-heading">
          <div><h2 className="section-title">完整报告覆盖的主题</h2><p>以下主题同属一份完整报告。「命盘」看结构，「报告」看解读。</p></div>
          <div className="topic-actions">
            <Link className="btn btn-small" to="/chart/demo/report"><span aria-hidden="true">📄</span>打开我的报告</Link>
            <Link className="btn btn-primary btn-small" to="/pricing"><span aria-hidden="true">🔒</span>查看价格与权益</Link>
          </div>
        </div>
        <div className="topic-grid">
          <article className="paper-card home-topic"><span className="topic-icon" aria-hidden="true">👤</span><div className="topic-body"><h3>自我探索</h3><p>理解你的先天特质、思维模式与内在驱动力。</p><span className="stage-badge">第 01 · 03 章</span></div></article>
          <article className="paper-card home-topic"><span className="topic-icon" aria-hidden="true">❤</span><div className="topic-body"><h3>感情关系</h3><p>看见关系中的互动模式，增进理解与沟通。</p><span className="stage-badge">第 06 章</span></div></article>
          <article className="paper-card home-topic"><span className="topic-icon" aria-hidden="true">💼</span><div className="topic-body"><h3>事业方向</h3><p>识别适合的发展路径与节奏，把握关键机遇。</p><span className="stage-badge">第 05 章</span></div></article>
          <article className="paper-card home-topic"><span className="topic-icon" aria-hidden="true">⛰</span><div className="topic-body"><h3>当前阶段</h3><p>洞察人生阶段主题，做出更好的当下选择。</p><span className="stage-badge">第 02 · 09 章</span></div></article>
        </div>
        <Link className="paper-card learning-entry" to="/learn">
          <span className="learning-entry-icon"><span aria-hidden="true">📖</span></span>
          <span>
            <strong>从基础概念开始理解命盘</strong>
            <p>进入学习中心，了解日主、月令、五行关系，以及我们如何避免把命理简化成性格标签。已读 9 / 24 篇。</p>
          </span>
          <span className="learning-entry-action">进入学习中心 <span aria-hidden="true">›</span></span>
        </Link>
      </section>

      {/* ============ 信任区 ============ */}
      <section className="shell trust-section" aria-labelledby="trust-title">
        <div className="topic-heading">
          <div><h2 className="section-title" id="trust-title">上线四个月，大家在用它做什么</h2><p>2026-03-18 正式上线，v1.4.2 起支持大运流年时间轴与关系合盘。</p></div>
        </div>
        <div className="trust-grid">
          <article className="paper-card trust-stat"><strong>47.2 万份</strong><span>累计生成命盘</span></article>
          <article className="paper-card trust-stat"><strong>12.8 万</strong><span>注册用户</span></article>
          <article className="paper-card trust-stat"><strong>4 个月</strong><span>自 2026-03-18 稳定运行</span></article>
        </div>
        <div className="review-grid">
          {reviewList.map((r, i) => (
            <article className="paper-card review-card" key={i}>
              <span className="review-mark" aria-hidden="true">「</span>
              <p className="review-quote">{r.text}</p>
              <p className="review-meta">
                <span className="review-who">{r.who}</span>
                <span className="review-date">{r.date}</span>
                <span className="review-tag">{r.tag}</span>
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* ============ 我的完整报告 + 分析方法 ============ */}
      <section className="shell home-bottom">
        <article className="paper-card sample-report">
          <div className="section-heading"><h2 className="section-title">我的完整报告</h2><Link to="/chart/demo/report">继续阅读 <span aria-hidden="true">›</span></Link></div>
          <div className="sample-content">
            <div className="report-cover">
              <strong>林遥<br />完整报告</strong>
              <small>更新于 2026-07-24</small>
            </div>
            <div className="report-chapters">
              {chapters.map((ch) => (
                <Link className={`report-row${ch.current ? ' is-current' : ''}`} key={ch.no} to="/chart/demo/report">
                  <span className="icon" aria-hidden="true">{ch.no === '07' ? '💳' : ch.no === '05' ? '💼' : ch.no === '06' ? '❤' : '🌿'}</span>
                  <div><strong>{ch.no} · {ch.title}</strong><small>{ch.state}</small></div>
                  <span className="icon" aria-hidden="true">›</span>
                </Link>
              ))}
            </div>
          </div>
          <p className="report-progress-line">已读 6 / 10 章<span className="resume-progress" role="img" aria-label="已读 6 章，共 10 章"><i style={{ width: '60%' }} /></span>累计阅读报告 4 份</p>
        </article>

        <article className="paper-card method-panel" id="method">
          <div className="section-heading"><h2 className="section-title">知命 Clarity 的分析方法</h2><Link to="/about#method">完整方法说明 <span aria-hidden="true">›</span></Link></div>
          <div className="method-flow">
            <div className="method-step">
              <div className="method-symbol"><span className="method-icon" aria-hidden="true">▤</span></div>
              <div><strong>排盘与结构解析</strong><p>准确排出四柱，分析日主、月令、十神与藏干。</p></div>
            </div>
            <div className="method-arrow" aria-hidden="true" />
            <div className="method-step">
              <div className="method-symbol"><span className="method-icon" aria-hidden="true">⚖</span></div>
              <div><strong>五行生克与平衡</strong><p>评估五行分布与生克制化，判断整体结构层次。</p></div>
            </div>
            <div className="method-arrow" aria-hidden="true" />
            <div className="method-step">
              <div className="method-symbol"><span className="method-icon" aria-hidden="true">☀</span></div>
              <div><strong>大运流年与建议</strong><p>结合阶段节律，给出可执行的生活与决策建议。</p></div>
            </div>
          </div>
          <div className="method-note">
            <span className="icon" aria-hidden="true">🛡</span>
            <span>分析边界：每条结论都标注它从哪个干支、哪个月令得出，可核对；我们不用命盘推导吉凶与医疗、投资决策。</span>
          </div>
        </article>
      </section>

      {/* ============ 免责声明 ============ */}
      <section className="shell" style={{ marginTop: 'var(--section-gap)', marginBottom: 'var(--section-gap)' }}>
        <div className="product-note">
          <span className="icon" aria-hidden="true">🛡</span>
          <span>所有命理内容仅供娱乐参考，不构成医疗、投资、法律或婚恋决策依据。</span>
        </div>
      </section>
    </div>
  )
}
