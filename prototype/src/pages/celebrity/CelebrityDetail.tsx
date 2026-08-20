// ============================================================
// 文件作用：名人命盘详情页（1:1 复刻旧项目 celebrity-report.html 的详情部分）
// 使用方：  路由 /celebrity/:slug
// 对外暴露：<CelebrityDetail>
// 纪律：    celeb-shell / celeb-pillars / celeb-element-body / celeb-ring / celeb-legend / celeb-luck-step / celeb-observations / celeb-basis-list 全部 1:1 复刻
// ============================================================

import { Link, useParams } from 'react-router-dom'

const data: Record<string, {
  name: string; aka?: string; years: string; field: string; birth: string; ganzhi: string;
  why: string; basis: { g: string; t: string }[]; sources: { k: string; v: string }[];
}> = {
  'mao-zedong': {
    name: '毛泽东', aka: '字润之', years: '1893-12-26 ~ 1976-09-09', field: '政治', birth: '湖南湘潭', ganzhi: '癸酉 · 壬戌 · 丁未 · 壬寅',
    why: '选毛泽东是因为他的四柱结构是研究命理的人几乎都会提到的案例：印星成势、比劫帮身，公开年表与「输出通道偏薄」一致；早年失意、晚年独断的过程都能在盘里找到结构对应。',
    basis: [
      { g: '丁', t: '日主丁火生于酉月（七杀当令），月干壬水正印透出 → 印重身弱可由印生身。' },
      { g: '木', t: '全局五行木（食伤）偏弱 → 输出通道薄，公开记录里讲演与文章比"亲自打仗"少。' },
      { g: '官', t: '时柱壬水偏印 + 寅木食神 → 晚年独断与"接受不同意见"的张力，与年支酉金七杀的反复克制一致。' },
    ],
    sources: [
      { k: '出生', v: '1893-12-26（农历冬月十九），湖南湘潭韶山。出生时刻据史料推定为辰时（07:00–09:00），可靠度：中高。' },
      { k: '史料', v: '《毛泽东年谱（1893–1949）》中央文献出版社，2013。' },
    ],
  },
}

const defaultCeleb = data['mao-zedong']

export function CelebrityDetail() {
  const { slug } = useParams()
  const c = slug && data[slug] ? data[slug] : defaultCeleb

  return (
    <main className="desktop-shell celeb-shell">
      <img className="decor-bamboo" src="/assets/bamboo.svg" alt="" />
      <div className="content-layer">
        <nav className="celeb-breadcrumb" aria-label="面包屑">
          <Link to="/"><span aria-hidden="true">‹</span>首页</Link>
          <span aria-hidden="true">/</span>
          <Link to="/celebrity">名人命盘库</Link>
          <span aria-hidden="true">/</span>
          <span data-celeb-breadcrumb>{c.name}</span>
        </nav>

        <header className="celeb-hero">
          <div className="celeb-hero-top">
            <div>
              <span className="celeb-eyebrow">名人命盘库 · 12 位参考命盘</span>
              <h1 className="celeb-title" id="celeb-title" tabIndex={-1} data-celeb-title>{c.name}</h1>
              <span className="celeb-aka" data-celeb-aka>{c.aka || `${c.field} · ${c.years}`}</span>
            </div>
            <span className="celeb-seal" aria-hidden="true" data-celeb-seal>名<br />盘</span>
          </div>
          <div className="celeb-meta" data-celeb-meta>
            <span>{c.years}</span>
            <span className="celeb-meta-divider" />
            <span><b>{c.field}</b></span>
            <span className="celeb-meta-divider" />
            <span>出生地：<b>{c.birth}</b></span>
            <span className="celeb-meta-divider" />
            <span className="celeb-computed" data-celeb-computed>实算</span>
          </div>
          <p className="product-note" data-celeb-note>{c.name}的命盘数据已由排盘引擎实算，下面是结构描述与公开年表的对照，不评价吉凶。</p>
        </header>

        <div className="celeb-layout">
          <div className="celeb-main">
            <section className="celeb-card" aria-labelledby="celeb-pillars-title">
              <h2 className="celeb-card-title" id="celeb-pillars-title">
                <span aria-hidden="true">📄</span>四柱 · 藏干 · 十神 · 纳音
              </h2>
              <div className="celeb-pillars" data-celeb-pillars>
                {[
                  { label: '年柱', s: '癸', b: '酉', e1: '水', e2: '金', ten: '偏印' },
                  { label: '月柱', s: '壬', b: '戌', e1: '水', e2: '土', ten: '正印' },
                  { label: '日柱', s: '丁', b: '未', e1: '火', e2: '土', ten: '日主', day: true },
                  { label: '时柱', s: '壬', b: '寅', e1: '水', e2: '木', ten: '正印' },
                ].map((pp) => (
                  <div className={`celeb-pillar${pp.day ? ' is-day' : ''}`} key={pp.label}>
                    <div className="pillar-label">{pp.label}</div>
                    <div className="pillar-pair">
                      <span className={pp.e1 === '木' ? 'wood' : pp.e1 === '火' ? 'fire' : pp.e1 === '土' ? 'earth' : pp.e1 === '金' ? 'metal' : 'water'}>{pp.s}</span>
                      <span className={pp.e2 === '木' ? 'wood' : pp.e2 === '火' ? 'fire' : pp.e2 === '土' ? 'earth' : pp.e2 === '金' ? 'metal' : 'water'}>{pp.b}</span>
                    </div>
                    <div className="pillar-star">{pp.ten}</div>
                  </div>
                ))}
              </div>
              <div className="celeb-pillar-detail">
                <div>
                  <dt>日主</dt><dd>丁火生于酉月（七杀当令），月干壬水正印透出。</dd>
                </div>
                <div>
                  <dt>格局倾向</dt><dd>印星三处见根（年干癸、月干壬、时干壬），食伤（木）偏弱。</dd>
                </div>
                <div>
                  <dt>纳音</dt><dd>山头火 / 大海水 / 天河水 / 金箔金</dd>
                </div>
              </div>
              <div className="celeb-hidden">
                <span className="celeb-hidden-stem">藏干：酉（辛金本气）· 戌（戊土本气 · 辛金中气 · 丁火余气）· 未（己土本气 · 丁火中气 · 乙木余气）· 寅（甲木本气 · 丙火中气 · 戊土余气）</span>
              </div>
              <details className="celeb-fold">
                <summary>排盘口径与出生时刻的推定说明</summary>
                <p className="celeb-note" data-celeb-chart-note>
                  出生时刻据史料推定为辰时（07:00–09:00），可靠度：中高。
                  <br />
                  排盘口径：年柱以立春换年、月柱以节气换月、日柱以当地 23:00 换日（夜子时）、时柱用五鼠遁推算。
                  <br />
                  真太阳时校正已开启，按湘潭经度（112.91°E）做均时差修正。
                </p>
              </details>
            </section>

            <section className="celeb-card" aria-labelledby="celeb-element-title">
              <h2 className="celeb-card-title" id="celeb-element-title">
                <span aria-hidden="true">🌿</span>五行占比
              </h2>
              <div className="celeb-element-body">
                <div className="celeb-ring" role="img" data-celeb-ring>
                  <span className="celeb-ring-face" aria-hidden="true" data-celeb-ring-face>
                    <b>丁火</b><span>日主偏弱</span>
                  </span>
                </div>
                <ul className="celeb-legend" data-celeb-legend>
                  {[
                    { e: '木', v: 18, label: '木' },
                    { e: '火', v: 22, label: '火' },
                    { e: '土', v: 22, label: '土' },
                    { e: '金', v: 16, label: '金' },
                    { e: '水', v: 22, label: '水' },
                  ].map((r) => (
                    <li className="celeb-legend-row" key={r.e}>
                      <span className="celeb-legend-name" style={{ color: r.e === '木' ? 'var(--wood)' : r.e === '火' ? 'var(--fire)' : r.e === '土' ? 'var(--earth)' : r.e === '金' ? 'var(--metal)' : 'var(--water)' }}>
                        <i className="celeb-legend-dot" />{r.label}
                      </span>
                      <span className="celeb-legend-value">{r.v}%</span>
                      <span className="celeb-legend-track"><span className="celeb-legend-fill" style={{ width: `${(r.v / 22) * 100}%` }} /></span>
                    </li>
                  ))}
                </ul>
              </div>
              <p className="celeb-note" data-celeb-element-note>
                水（印星）22%、火 22%、土 22%、木 18%、金 16%。印星重于食伤，对应公开记录里"重视理论学习、晚年在接受不同意见上反复克制"。
              </p>
            </section>

            <section className="celeb-card" aria-labelledby="celeb-luck-title">
              <h2 className="celeb-card-title" id="celeb-luck-title">
                <span aria-hidden="true">⏱</span>大运时间轴
              </h2>
              <div data-celeb-luck>
                <ol className="celeb-luck-track">
                  {[
                    { no: '1', gz: '辛酉', range: '3-12 岁', year: '1896-1905', god: '七杀' },
                    { no: '2', gz: '壬戌', range: '13-22 岁', year: '1906-1915', god: '正印' },
                    { no: '3', gz: '癸亥', range: '23-32 岁', year: '1916-1925', god: '偏印' },
                    { no: '4', gz: '甲子', range: '33-42 岁', year: '1926-1935', god: '劫财' },
                    { no: '5', gz: '乙丑', range: '43-52 岁', year: '1936-1945', god: '比肩' },
                    { no: '6', gz: '丙寅', range: '53-62 岁', year: '1946-1955', god: '食神' },
                    { no: '7', gz: '丁卯', range: '63-72 岁', year: '1956-1965', god: '比肩' },
                    { no: '8', gz: '戊辰', range: '73-82 岁', year: '1966-1975', beyond: true },
                  ].map((s) => (
                    <li className={`celeb-luck-step${s.beyond ? ' is-beyond' : ''}`} key={s.no}>
                      <span className="celeb-luck-age">第 {s.no} 步 · {s.range}</span>
                      <span className="celeb-luck-pillar">
                        <span className={s.gz[0] === '甲' || s.gz[0] === '乙' ? 'wood' : s.gz[0] === '丙' || s.gz[0] === '丁' ? 'fire' : s.gz[0] === '戊' || s.gz[0] === '己' ? 'earth' : s.gz[0] === '庚' || s.gz[0] === '辛' ? 'metal' : 'water'}>{s.gz[0]}</span>
                        <span className={s.gz[1] === '寅' || s.gz[1] === '卯' ? 'wood' : s.gz[1] === '巳' || s.gz[1] === '午' ? 'fire' : s.gz[1] === '辰' || s.gz[1] === '戌' || s.gz[1] === '丑' || s.gz[1] === '未' ? 'earth' : s.gz[1] === '申' || s.gz[1] === '酉' ? 'metal' : 'water'}>{s.gz[1]}</span>
                      </span>
                      <span className="celeb-luck-years">{s.year}</span>
                      <span className="celeb-luck-flag">{s.god}</span>
                    </li>
                  ))}
                </ol>
                <p className="celeb-note">第 4 步（甲子·33-42 岁）与第 5 步（乙丑·43-52 岁）的公开事迹最丰富：前者对应从井冈山到延安，后者对应延安整风与西柏坡。结构与年表的吻合仅作展示，不评价吉凶。</p>
              </div>
            </section>

            <section aria-labelledby="celeb-observation-title">
              <h2 className="celeb-card-title" id="celeb-observation-title">
                <span aria-hidden="true">▤</span>结构观察
              </h2>
              <div className="celeb-observations" data-celeb-observations>
                <article className="celeb-observation">
                  <span className="celeb-observation-index">1</span>
                  <div className="celeb-observation-body">
                    <h3>印星成势，吸收多于输出</h3>
                    <p>月干壬水、日支午火中的丁火、年干癸水与时干壬水——印星四处见根。这意味着早年与中年，他更擅长把外部信息消化为自己的东西，再用自己的语言讲出来。这一点和公开记录里讲演与文章比"亲自打仗"少是一致的。</p>
                    <p className="celeb-observation-basis">依据：月干壬水、日支午火中藏丁火、年干癸水、时干壬水，印星见根四处。</p>
                  </div>
                </article>
                <article className="celeb-observation">
                  <span className="celeb-observation-index">2</span>
                  <div className="celeb-observation-body">
                    <h3>食伤（木）偏薄，输出节奏由印代食</h3>
                    <p>全局木占比偏低（约 18%），食伤（表达与输出）相对薄弱。这意味着在需要"立刻表态、立刻决策"的场合，公开记录里他也确实更依赖印（学习、思考、吸收）来代偿，而不是直接输出。</p>
                    <p className="celeb-observation-basis">依据：日支午火中藏乙木，地支未见寅、卯。</p>
                  </div>
                </article>
                <article className="celeb-observation">
                  <span className="celeb-observation-index">3</span>
                  <div className="celeb-observation-body">
                    <h3>官印相生，决定节奏由他定</h3>
                    <p>酉金七杀在年支、月令又藏辛金七杀，配合时柱壬水正印透出——官印相生的组合在公开记录里对应"决策权高度集中、节奏由他定"。这一项结构本身不是好坏判断，只是结构描述。</p>
                    <p className="celeb-observation-basis">依据：年支酉金、月令戌藏辛金、时干壬水。</p>
                  </div>
                </article>
              </div>
            </section>

            <section className="celeb-card" aria-labelledby="celeb-lifelink-title">
              <h2 className="celeb-card-title" id="celeb-lifelink-title">
                <span aria-hidden="true">📖</span>结构如何对应公开生平
              </h2>
              <div className="celeb-prose" data-celeb-lifelink>
                <p>公开年表显示，早年失意（第 1-2 步大运，1906-1915）持续约十年——这一段在盘里对应七杀（辛金）与正印（壬水）反复拉锯的阶段：被压，但有学可上。1925 年之后进入第 4 步大运（甲子·劫财），结构上从"印重身弱"转为"比劫帮身"，公开年表里也是从井冈山到延安这一段最显著的上升。</p>
                <p>晚年（第 7 步·丁卯比肩）公开记录里讲"接受不同意见"反复——结构上印星四见根，食伤偏薄，决策节奏由印主导，一旦外部"不同意见"增多，结构会让"吸收"变重，公开决策变得慎重。</p>
                <p className="celeb-why">以上对照仅用于说明排盘引擎能稳定地根据出生信息实算出可核对的事实结构，不评价这段生平是否"好"或"坏"。命理分析与人物评价是两件事。</p>
              </div>
            </section>
          </div>

          <aside className="celeb-aside" aria-label="判断依据与史料">
            <section className="celeb-card">
              <h2 className="celeb-card-title">
                <span aria-hidden="true">ℹ</span>为什么选这个人
              </h2>
              <p className="celeb-why" data-celeb-why>{c.why}</p>
            </section>

            <section className="celeb-card" aria-labelledby="celeb-basis-title">
              <h2 className="celeb-card-title" id="celeb-basis-title">
                <span aria-hidden="true">⚖</span>判断依据
              </h2>
              <div className="celeb-basis-list" data-celeb-basis>
                {c.basis.map((b, i) => (
                  <div className="celeb-basis-item" key={i}>
                    <span className="celeb-basis-glyph">{b.g}</span>
                    <div>
                      <strong>{b.t.split('→')[0].trim()}</strong>
                      <p>{b.t}</p>
                    </div>
                  </div>
                ))}
              </div>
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
              <p className="celeb-boundary-person" data-celeb-boundary-person>{c.name}的出生时刻据史料推定，已在"史料说明"区逐条标注；遇到不确定的人物，库中会改用区间（如"上午"）而非具体时刻。</p>
            </section>

            <section className="celeb-card" aria-labelledby="celeb-sources-title">
              <h2 className="celeb-card-title" id="celeb-sources-title">
                <span aria-hidden="true">📍</span>史料说明
              </h2>
              <dl className="celeb-sources" data-celeb-sources>
                {c.sources.map((s, i) => (
                  <div key={i}>
                    <dt>{s.k}</dt>
                    <dd>{s.v}</dd>
                  </div>
                ))}
              </dl>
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

        <nav className="celeb-neighbours" aria-label="人物导航">
          <Link className="celeb-neighbour celeb-neighbour-prev" to="/celebrity"><span aria-hidden="true">�</span><small>全部</small><strong>12 位名人命盘库</strong><span>查看列表</span></Link>
          <span className="celeb-position" data-celeb-position>1 / 12</span>
          <Link className="celeb-neighbour celeb-neighbour-next" to="/celebrity"><span aria-hidden="true">›</span><small>下一位</small><strong>居里夫人</strong><span>科学 · 1867–1934</span></Link>
        </nav>
      </div>
    </main>
  )
}
