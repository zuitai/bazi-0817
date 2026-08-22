// ============================================================
// 文件作用：名人命盘详情页——从 mocks/celebrity.ts 单一真源取数（换人必换盘）
// 使用方：  路由 /celebrity/:slug
// 对外暴露：<CelebrityDetail>
// 纪律：    四柱/藏干/纳音/五行/大运/结构观察全部数据化渲染；
//           上一位/下一位按真源序列生成真实 prev/next 链接，位置指示动态计算；
//           未收录 slug 一律给「整理中」空态并返回列表，禁止静默兜底显示他人；
//           页脚固定一行标准免责（UI 规范 §5）
// ============================================================

import { Link, useParams } from 'react-router-dom'
import { celebrityProfiles } from '../../mocks/celebrity'
import { Icon } from '../../components/ui/Icon'

// 五行汉字 → 类名（四柱大字与图例着色共用）
const WUXING_CLASS: Record<string, string> = { 木: 'wood', 火: 'fire', 土: 'earth', 金: 'metal', 水: 'water' }
// 大运干支字符 → 五行类名（天干取本性，地支取本气）
const STEM_WUXING: Record<string, string> = { 甲: 'wood', 乙: 'wood', 丙: 'fire', 丁: 'fire', 戊: 'earth', 己: 'earth', 庚: 'metal', 辛: 'metal', 壬: 'water', 癸: 'water' }
const BRANCH_WUXING: Record<string, string> = { 寅: 'wood', 卯: 'wood', 子: 'water', 亥: 'water', 巳: 'fire', 午: 'fire', 辰: 'earth', 戌: 'earth', 丑: 'earth', 未: 'earth', 申: 'metal', 酉: 'metal' }

export function CelebrityDetail() {
  const { slug } = useParams()
  const idx = celebrityProfiles.findIndex((p) => p.slug === slug)
  const profile = idx >= 0 ? celebrityProfiles[idx] : undefined
  const d = profile?.detail
  const total = celebrityProfiles.length

  // 真源序列上的上一位 / 下一位：到头则回列表（不再永远指向列表）
  const prevProfile = idx > 0 ? celebrityProfiles[idx - 1] : undefined
  const nextProfile = idx >= 0 && idx < total - 1 ? celebrityProfiles[idx + 1] : undefined

  // ——「整理中 / 未收录」空态：不渲染任何人的盘面数据——
  if (!profile || !d) {
    return (
      <main className="desktop-shell celeb-shell">
        <img className="decor-bamboo" src="/assets/bamboo.svg" alt="" />
        <div className="content-layer">
          <nav className="celeb-breadcrumb" aria-label="面包屑">
            <Link to="/"><Icon name="back" size={12} />首页</Link>
            <span aria-hidden="true">/</span>
            <Link to="/celebrity">名人命盘库</Link>
            <span aria-hidden="true">/</span>
            <span>{profile ? profile.name : '未收录'}</span>
          </nav>

          <div className="celeb-pending" role="status">
            <span className="celeb-badge-pending">{profile ? '整理中' : '未收录'}</span>
            <h2>{profile ? `${profile.name}的命盘解读整理中` : '库里还没有这位人物'}</h2>
            <p>
              {profile
                ? '这位人物的完整命盘解读（四柱十神、五行占比、大运时间轴与结构观察）正在整理与核对中，暂不展示。我们不用其他人物的数据静默兜底。'
                : '这个链接没有对应库内人物，请从列表中选择。'}
            </p>
            <Link className="btn btn-primary" to="/celebrity"><Icon name="back" size={15} /> 返回名人命盘库</Link>
          </div>

          {profile && (
            <nav className="celeb-neighbours" aria-label="人物导航">
              {prevProfile ? (
                <Link className="celeb-neighbour celeb-neighbour-prev" to={`/celebrity/${prevProfile.slug}`}>
                  <span className="celeb-nav-icon"><Icon name="back" size={16} /></span><small>上一位</small>
                  <strong>{prevProfile.name}</strong>
                  <span>{prevProfile.field} · {prevProfile.years}{!prevProfile.ready && ' · 整理中'}</span>
                </Link>
              ) : (
                <Link className="celeb-neighbour celeb-neighbour-prev" to="/celebrity">
                  <span className="celeb-nav-icon"><Icon name="back" size={16} /></span><small>全部</small>
                  <strong>{total} 位名人命盘库</strong>
                  <span>查看列表</span>
                </Link>
              )}
              <span className="celeb-position" data-celeb-position>{idx + 1} / {total}</span>
              {nextProfile ? (
                <Link className="celeb-neighbour celeb-neighbour-next" to={`/celebrity/${nextProfile.slug}`}>
                  <span className="celeb-nav-icon"><Icon name="arrow" size={16} /></span><small>下一位</small>
                  <strong>{nextProfile.name}</strong>
                  <span>{nextProfile.field} · {nextProfile.years}{!nextProfile.ready && ' · 整理中'}</span>
                </Link>
              ) : (
                <Link className="celeb-neighbour celeb-neighbour-next" to="/celebrity">
                  <span className="celeb-nav-icon"><Icon name="arrow" size={16} /></span><small>全部</small>
                  <strong>{total} 位名人命盘库</strong>
                  <span>查看列表</span>
                </Link>
              )}
            </nav>
          )}

          <p className="product-note celebs-footer-note">所有命理内容仅供娱乐参考，不构成医疗、投资、法律或婚恋决策建议。</p>
        </div>
      </main>
    )
  }

  // ——已收录人物：全部区块由 detail 数据渲染——
  const elementMax = Math.max(...d.elements.map((e) => e.v))

  return (
    <main className="desktop-shell celeb-shell">
      <img className="decor-bamboo" src="/assets/bamboo.svg" alt="" />
      <div className="content-layer">
        <nav className="celeb-breadcrumb" aria-label="面包屑">
          <Link to="/"><Icon name="back" size={12} />首页</Link>
          <span aria-hidden="true">/</span>
          <Link to="/celebrity">名人命盘库</Link>
          <span aria-hidden="true">/</span>
          <span data-celeb-breadcrumb aria-current="page">{profile.name}</span>
        </nav>

        <header className="celeb-hero">
          <div className="celeb-hero-top">
            <div>
              <span className="celeb-eyebrow">名人命盘库 · {total} 位参考命盘</span>
              {/* 印章原绝对悬于标题右上远处、视觉孤立，现改为紧贴标题旁的小徽章：
                  缩为 36px（w-9 h-9 覆盖 legacy 的 52px），随标题同行排列，保留 data-celeb-seal 锚点 */}
              <span className="flex items-center gap-3 flex-wrap">
                <h1 className="celeb-title" id="celeb-title" tabIndex={-1} data-celeb-title>{profile.name}</h1>
                <span className="celeb-seal w-9 h-9" aria-hidden="true" data-celeb-seal>名<br />盘</span>
              </span>
              <span className="celeb-aka" data-celeb-aka>{d.aka || `${profile.field} · ${profile.years}`}</span>
            </div>
          </div>
          <div className="celeb-meta" data-celeb-meta>
            {/* 生卒年为数据数字：叠加公共 .num（律二 tabular-nums） */}
            <span className="num">{profile.years}</span>
            <span className="celeb-meta-divider" />
            <span><b>{profile.field}</b></span>
            <span className="celeb-meta-divider" />
            <span>出生地：<b>{profile.birth}</b></span>
            <span className="celeb-meta-divider" />
            <span className="celeb-computed" data-celeb-computed>实算</span>
          </div>
          <p className="product-note" data-celeb-note>{profile.name}的命盘数据由排盘引擎按推定的出生信息实算，下面是结构描述与公开年表的对照，不评价吉凶。</p>
        </header>

        <div className="celeb-layout">
          <div className="celeb-main">
            <section className="celeb-card" aria-labelledby="celeb-pillars-title">
              <h2 className="celeb-card-title" id="celeb-pillars-title">
                <Icon name="document" size={16} />四柱 · 藏干 · 十神 · 纳音
              </h2>
              <div className="celeb-pillars" data-celeb-pillars>
                {d.pillars.map((pp) => (
                  <div className={`celeb-pillar${pp.day ? ' is-day' : ''}`} key={pp.label}>
                    <div className="pillar-label">{pp.label}</div>
                    <div className="pillar-pair">
                      <span className={WUXING_CLASS[pp.e1]}>{pp.s}</span>
                      <span className={WUXING_CLASS[pp.e2]}>{pp.b}</span>
                    </div>
                    <div className="pillar-star">{pp.ten}</div>
                  </div>
                ))}
              </div>
              <div className="celeb-pillar-detail">
                {d.pillarNotes.map((n) => (
                  <div key={n.dt}>
                    <dt>{n.dt}</dt><dd>{n.dd}</dd>
                  </div>
                ))}
              </div>
              <div className="celeb-hidden">
                <span className="celeb-hidden-stem">藏干：{d.hiddenStems}</span>
              </div>
              <details className="celeb-fold">
                <summary>排盘口径与出生时刻的推定说明</summary>
                <p className="celeb-note" data-celeb-chart-note>
                  {d.chartNote.split('\n').map((line, i) => (
                    <span key={i}>{line}{i < d.chartNote.split('\n').length - 1 && <br />}</span>
                  ))}
                </p>
              </details>
            </section>

            <section className="celeb-card" aria-labelledby="celeb-element-title">
              <h2 className="celeb-card-title" id="celeb-element-title">
                <Icon name="leaf" size={16} />五行占比
              </h2>
              <div className="celeb-element-body">
                {/* 环形图为纯装饰呈现：role=img + aria-label 给出文本等价物 */}
                <div
                  className="celeb-ring"
                  role="img"
                  data-celeb-ring
                  aria-label={`五行占比环形示意，日主${d.ringFace.b}，${d.elements.map((e) => `${e.e}${e.v}%`).join('、')}`}
                >
                  <span className="celeb-ring-face" aria-hidden="true" data-celeb-ring-face>
                    <b>{d.ringFace.b}</b><span>{d.ringFace.s}</span>
                  </span>
                </div>
                <ul className="celeb-legend" data-celeb-legend>
                  {d.elements.map((r) => (
                    <li className="celeb-legend-row" key={r.e}>
                      <span className={`celeb-legend-name ${WUXING_CLASS[r.e]}`}>
                        <i className="celeb-legend-dot" />{r.e}
                      </span>
                      <span className="celeb-legend-value">{r.v}%</span>
                      <span className="celeb-legend-track"><span className="celeb-legend-fill" style={{ width: `${(r.v / elementMax) * 100}%` }} /></span>
                    </li>
                  ))}
                </ul>
              </div>
              <p className="celeb-note" data-celeb-element-note>{d.elementNote}</p>
            </section>

            <section className="celeb-card" aria-labelledby="celeb-luck-title">
              <h2 className="celeb-card-title" id="celeb-luck-title">
                <Icon name="clock" size={16} />大运时间轴
              </h2>
              <div data-celeb-luck>
                <ol className="celeb-luck-track">
                  {d.luck.map((s) => (
                    <li className={`celeb-luck-step${s.beyond ? ' is-beyond' : ''}`} key={s.no}>
                      <span className="celeb-luck-age">第 {s.no} 步 · {s.range}</span>
                      <span className="celeb-luck-pillar">
                        <span className={STEM_WUXING[s.gz[0]]}>{s.gz[0]}</span>
                        <span className={BRANCH_WUXING[s.gz[1]]}>{s.gz[1]}</span>
                      </span>
                      <span className="celeb-luck-years">{s.year}</span>
                      <span className="celeb-luck-flag">{s.god}</span>
                    </li>
                  ))}
                </ol>
                <p className="celeb-note">{d.luckNote}</p>
              </div>
            </section>

            <section aria-labelledby="celeb-observation-title">
              <h2 className="celeb-card-title" id="celeb-observation-title">
                <Icon name="chart" size={16} />结构观察
              </h2>
              <div className="celeb-observations" data-celeb-observations>
                {d.observations.map((o, i) => (
                  <article className="celeb-observation" key={o.h}>
                    <span className="celeb-observation-index">{i + 1}</span>
                    <div className="celeb-observation-body">
                      <h3>{o.h}</h3>
                      {o.ps.map((p, j) => <p key={j}>{p}</p>)}
                      <p className="celeb-observation-basis">{o.basis}</p>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="celeb-card" aria-labelledby="celeb-lifelink-title">
              <h2 className="celeb-card-title" id="celeb-lifelink-title">
                <Icon name="book" size={16} />结构如何对应公开生平
              </h2>
              <div className="celeb-prose" data-celeb-lifelink>
                {d.lifelink.map((p, i) => (
                  <p className={i === d.lifelink.length - 1 ? 'celeb-why' : undefined} key={i}>{p}</p>
                ))}
              </div>
            </section>
          </div>

          <aside className="celeb-aside" aria-label="判断依据与史料">
            <section className="celeb-card">
              <h2 className="celeb-card-title">
                <Icon name="info" size={16} />为什么选这个人
              </h2>
              <p className="celeb-why" data-celeb-why>{d.why}</p>
            </section>

            <section className="celeb-card" aria-labelledby="celeb-basis-title">
              <h2 className="celeb-card-title" id="celeb-basis-title">
                <Icon name="scale" size={16} />判断依据
              </h2>
              <div className="celeb-basis-list" data-celeb-basis>
                {d.basis.map((b, i) => (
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
                <Icon name="shield" size={16} />分析边界
              </h2>
              <ul className="celeb-boundary">
                <li>条形长度与百分比呈现的是结构层次，不是旺衰百分比，也不是吉凶评分。</li>
                <li>「日主辛金」这类表述不等于固定性格，只表示分析从这个日干开始。</li>
                <li>不能仅凭某一五行偏重推导职业、健康或吉凶结论。</li>
                <li>大运只列干支与时间区间；每一步是否有利要结合整张盘与现实条件判断，本页不评价。</li>
                <li>本库对人物只做结构描述与公开年表对照，不作性格论断、健康推断或家庭关系推断。</li>
              </ul>
              <p className="celeb-boundary-person" data-celeb-boundary-person>{profile.name}的出生时刻据史料推定，已在「史料说明」区逐条标注可靠度；遇到不确定的人物，库中会改用区间（如「上午」）而非具体时刻。</p>
            </section>

            <section className="celeb-card" aria-labelledby="celeb-sources-title">
              <h2 className="celeb-card-title" id="celeb-sources-title">
                <Icon name="pin" size={16} />史料说明
              </h2>
              <dl className="celeb-sources" data-celeb-sources>
                {d.sources.map((s) => (
                  <div key={s.k}>
                    <dt>{s.k}</dt>
                    <dd>{s.v}</dd>
                  </div>
                ))}
              </dl>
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

        <nav className="celeb-neighbours" aria-label="人物导航">
          {prevProfile ? (
            <Link className="celeb-neighbour celeb-neighbour-prev" to={`/celebrity/${prevProfile.slug}`}>
              <span className="celeb-nav-icon"><Icon name="back" size={16} /></span><small>上一位</small>
              <strong>{prevProfile.name}</strong>
              <span>{prevProfile.field} · {prevProfile.years}{!prevProfile.ready && ' · 整理中'}</span>
            </Link>
          ) : (
            <Link className="celeb-neighbour celeb-neighbour-prev" to="/celebrity">
              <span className="celeb-nav-icon"><Icon name="back" size={16} /></span><small>全部</small>
              <strong>{total} 位名人命盘库</strong>
              <span>查看列表</span>
            </Link>
          )}
          <span className="celeb-position" data-celeb-position>{idx + 1} / {total}</span>
          {nextProfile ? (
            <Link className="celeb-neighbour celeb-neighbour-next" to={`/celebrity/${nextProfile.slug}`}>
              <span className="celeb-nav-icon"><Icon name="arrow" size={16} /></span><small>下一位</small>
              <strong>{nextProfile.name}</strong>
              <span>{nextProfile.field} · {nextProfile.years}{!nextProfile.ready && ' · 整理中'}</span>
            </Link>
          ) : (
            <Link className="celeb-neighbour celeb-neighbour-next" to="/celebrity">
              <span className="celeb-nav-icon"><Icon name="arrow" size={16} /></span><small>全部</small>
              <strong>{total} 位名人命盘库</strong>
              <span>查看列表</span>
            </Link>
          )}
        </nav>

        {/* 页脚标准免责一行（UI 规范 §5 全站统一口径） */}
        <p className="product-note celebs-footer-note">所有命理内容仅供娱乐参考，不构成医疗、投资、法律或婚恋决策建议。</p>
      </div>
    </main>
  )
}
