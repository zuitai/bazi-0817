// ============================================================
// 文件作用：我的空间页（1:1 复刻旧项目 dashboard.html 的结构、类名、装饰位）
// 使用方：  路由 /me
// 对外暴露：<Me>
// 纪律：    dashboard-shell / profile-sidebar / profile-avatar / profile-summary / side-nav / plan-card / dashboard-main / welcome / summary-grid / summary-card / daily-card / chart-card / quota-card / continue-card / dashboard-section / chart-grid / chart-item / bottom-grid / recent-card / privacy-card 全部 1:1 复刻
// ============================================================

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { meChartHistory, meUser } from '../mocks/me'
import { meQuotaMeta } from '../mocks/meorders'
// 学习进度口径与 LearnList 对齐：已读篇数直接取共享真源集合，不再写死「9 篇」
import { learnReadSet } from './learn/LearnList'

// 会员档文案：按 meUser.membership 推导，与 Orders 页保持一致（monthly=月度 / yearly=年度）
const PLAN_NAME: Record<string, string> = {
  free: '未订阅',
  monthly: '月度会员',
  yearly: '年度会员',
}

const chartList = [
  { id: 'lin-yao', name: '林遥', relation: '我的命盘', dm: '乙木', mc: '申金', theme: '事业与节奏', birth: '1994-08-17 08:00', updated: '2026-07-24', read: '6/10', progress: 60, color: 'green' },
  { id: 'mother', name: '陈慧兰', relation: '母亲', dm: '辛金', mc: '卯木', theme: '健康与关系', birth: '1968-03-12 14:20', updated: '2026-07-18', read: '10/10', progress: 100, color: 'gold' },
  { id: 'partner', name: '周砚', relation: '伴侣', dm: '壬水', mc: '巳火', theme: '沟通与共识', birth: '1992-05-06 21:40', updated: '2026-07-11', read: '4/10', progress: 40, color: 'blue' },
  { id: 'client-chen', name: '陈叙', relation: '客户', dm: '辛金', mc: '戌土', theme: '职业选择', birth: '1990-11-02 08:15', updated: '2026-07-08', read: '2/10', progress: 20, color: 'red' },
]

const activity = [
  { time: '2026-07-25 22:08', tag: '报告', text: '开始阅读第 07 章', em: '「财富与资源管理」' },
  { time: '2026-07-25 21:14', tag: '追问', text: '追问了', em: '「乙木在申月是不是特别累」' },
  { time: '2026-07-25 07:52', tag: '每日', text: '每日指引打卡第 31 天，并记下了当天的感受' },
  { time: '2026-07-24 22:41', tag: '报告', text: '读完第 06 章', em: '「关系与人际互动」' },
  { time: '2026-07-24 10:03', tag: '订单', isOrder: true, text: '开通年度会员，订单 ', em: 'ZM20260724100312', href: '/me/orders#order-ZM20260724100312' },
  { time: '2026-07-24 09:48', tag: '命盘', isChart: true, text: '按真太阳时重算了自己的时柱，出生地校正为杭州' },
  { time: '2026-07-23 21:58', tag: '追问', text: '追问了', em: '「秋天做决定是不是该慢一点」' },
  { time: '2026-07-22 20:12', tag: '学习', text: '读完', em: '《十神快速对照》', sub: '，本月第 9 篇' },
  { time: '2026-07-19 22:07', tag: '报告', text: '导出了 ', em: '陈慧兰-完整报告-20260719.pdf' },
  { time: '2026-07-18 15:26', tag: '命盘', isChart: true, text: '把陈慧兰的报告主题调整为', em: '健康与关系' },
]

const recentQuestions = [
  { q: '乙木在申月是不是特别累', time: '07-25 21:14' },
  { q: '秋天做决定是不是该慢一点', time: '07-23 21:58' },
  { q: '陈叙的辛金和我的乙木怎么配合', time: '07-22 09:41' },
  { q: '我现在适合换工作吗', time: '07-20 13:22' },
]

export function Me() {
  const [menuOpen, setMenuOpen] = useState(false)
  // 追问额度：以 meQuotaMeta 为真源，与 Orders 页同口径（已用 = 总额 - 剩余）
  const quotaUsed = meQuotaMeta.total - meQuotaMeta.remaining
  const planName = PLAN_NAME[meUser.membership] ?? '未订阅'

  return (
    <div className="dashboard-shell desktop-shell">
      <aside className="profile-sidebar">
        <div className="profile-summary">
          <div className="profile-avatar" aria-hidden="true">{meUser.nickname.slice(0, 1)}</div>
          <strong data-account-name>{meUser.nickname}</strong>
          <small><span data-day-master="lin-yao">乙木</span>日主 · 月令 <span data-month-command="lin-yao">申金</span></small>
          <div className="profile-contact">
            <span>138****6027</span>
            <span data-account-email>{meUser.email}</span>
            <span>注册于 <time dateTime="2026-04-02">2026-04-02</time></span>
          </div>
        </div>
        <nav className="side-nav" aria-label="账户导航">
          {/* 站内跳转一律走 Link（SPA 路由），仅页内锚点保留 a */}
          <a className="active" aria-current="page" href="#overview"><span className="nav-mark" aria-hidden="true"><i /><i /><i /><i /></span>概览</a>
          <Link to="/chart/demo"><span className="icon" aria-hidden="true">📅</span>我的命盘</Link>
          <Link to="/chart/demo/report"><span className="icon" aria-hidden="true">📄</span>我的报告</Link>
          <Link to="/chart/demo/chat"><span className="icon" aria-hidden="true">💬</span>AI 追问</Link>
          <Link to="/me/orders"><span className="icon" aria-hidden="true">💼</span>订单与额度</Link>
          <Link to="/me/settings"><span className="icon" aria-hidden="true">⚙</span>设置与隐私</Link>
        </nav>
        <div className="plan-card">
          <strong>{planName}</strong>
          {/* 有效期与 meUser 同源，不再写死 */}
          {meUser.membership !== 'free' && (
            <span>有效期至 <time dateTime={meUser.membershipExpireAt}>{meUser.membershipExpireAt}</time></span>
          )}
          <div className="plan-actions">
            <Link className="btn btn-small" to="/pricing">查看权益</Link>
            <Link className="btn btn-small" to="/me/orders">管理订阅</Link>
          </div>
        </div>
      </aside>

      <main className="dashboard-main">
        <div className="dashboard-content">
          <details className="mobile-profile-menu" open={menuOpen} onToggle={(e) => setMenuOpen((e.target as HTMLDetailsElement).open)}>
            <summary>账户与空间导航</summary>
            <div>
              <Link to="/chart/demo">我的命盘</Link>
              <Link to="/chart/demo/report">我的报告</Link>
              <Link to="/chart/demo/chat">AI 追问</Link>
              <Link to="/me/orders">订单与额度</Link>
              <Link to="/me/settings">设置与隐私</Link>
              <Link to="/pricing">会员权益</Link>
            </div>
          </details>

          <header className="welcome" id="overview">
            <div>
              {/* 问候称呼与侧栏昵称同一身份：统一取 meUser.nickname */}
              <h1><span data-greeting>下午好</span>，<span data-greet-name>{meUser.nickname}</span></h1>
              {/* 追问次数用额度真源 quotaUsed（=2），不再写死 12 */}
              <p>你已保存 4 份命盘，本月读完 6 章报告、追问 {quotaUsed} 次；每日指引已连续 31 天。</p>
            </div>
            <span className="meta-badge">
              <span aria-hidden="true">✓</span>{planName}
              {meUser.membership !== 'free' && ` · 有效期至 ${meUser.membershipExpireAt}`}
            </span>
          </header>

          <section className="summary-grid" aria-label="今日概览">
            <article className="paper-card summary-card daily-card">
              <img className="sprout" src="/assets/sprout.svg" alt="" />
              <div className="summary-label"><span aria-hidden="true">🌿</span>今日指引 · <time dateTime="2026-07-26" data-dash-today>7 月 26 日</time></div>
              <div className="daily-copy">
                <h2>先收束，再推进</h2>
                <p>申月金气仍旺，把手上摊开的事收成两三件再往前走，比同时推进更省力。</p>
                <Link className="btn btn-primary btn-small" to="/daily">查看今日建议 <span aria-hidden="true">›</span></Link>
              </div>
            </article>

            <article className="paper-card summary-card chart-card">
              <div className="summary-label"><span aria-hidden="true">📖</span>我的命盘</div>
              <p className="birth">1994 年 8 月 17 日 08:00 · 浙江杭州（已按真太阳时校正）</p>
              <div className="compact-pillars" data-pillars="lin-yao">
                <div className="compact-pillar"><small>年柱</small><strong data-pillar="year">甲{'\n'}戌</strong></div>
                <div className="compact-pillar"><small>月柱</small><strong data-pillar="month">壬{'\n'}申</strong></div>
                <div className="compact-pillar"><small>日柱</small><strong data-pillar="day">乙{'\n'}亥</strong></div>
                <div className="compact-pillar"><small>时柱</small><strong data-pillar="hour">庚{'\n'}辰</strong></div>
              </div>
              <div className="chart-foot">
                <span><span aria-hidden="true">✓</span>已校正真太阳时</span>
                <Link to="/chart/demo">查看详情<span aria-hidden="true">›</span></Link>
              </div>
            </article>

            <article className="paper-card summary-card quota-card">
              <div className="summary-label"><span aria-hidden="true">💬</span>追问额度</div>
              <p className="quota-lead">本月已用</p>
              <div className="quota-number">{quotaUsed}<small> / {meQuotaMeta.total} 次</small></div>
              <div className="quota-meter-bar" role="progressbar" aria-label="本月追问额度" aria-valuemin={0} aria-valuemax={meQuotaMeta.total} aria-valuenow={quotaUsed} aria-valuetext={`已用 ${quotaUsed} 次，共 ${meQuotaMeta.total} 次`}><i style={{ width: `${(quotaUsed / meQuotaMeta.total) * 100}%` }} /></div>
              <p className="quota-copy">剩余 {meQuotaMeta.remaining} 次 · <time dateTime={meQuotaMeta.resetDay} data-quota-reset>{meQuotaMeta.resetDay}</time> 重置</p>
              <Link className="quota-link" to="/chart/demo/chat">去追问<span aria-hidden="true">›</span></Link>
            </article>
          </section>

          <section className="paper-card continue-card" aria-labelledby="continue-title">
            <div>
              <span className="eyebrow">继续阅读</span>
              <h2 id="continue-title">第 07 章 · 财富与资源管理</h2>
              <p>林遥 · 完整报告 · 上次阅读 <time dateTime="2026-07-25T22:08">2026-07-25 22:08</time>，停在「现金流的节奏比总量更值得管」这一节。</p>
              <p className="continue-meta">
                <span className="progress" role="progressbar" aria-label="报告阅读进度" aria-valuemin={0} aria-valuemax={10} aria-valuenow={6} aria-valuetext="已读 6 章，共 10 章"><i style={{ width: '60%' }} /></span>
                已读 6 / 10 章
              </p>
            </div>
            {/* ChartReport 目前不消费 ?chapter 参数（跨页问题已上报），这里先降级为不带参数的入口 */}
            <Link className="btn btn-primary btn-small" to="/chart/demo/report">继续读第 07 章 <span aria-hidden="true">›</span></Link>
          </section>

          <section className="paper-card dashboard-section" aria-labelledby="month-title">
            <div className="section-heading">
              <h2 className="section-title" id="month-title"><span aria-hidden="true">📊</span>本月概览</h2>
              <Link className="view-all" to="/me/orders#quota">额度明细<span aria-hidden="true">›</span></Link>
            </div>
            <dl className="stat-row">
              <div className="stat-cell"><dt>读完章节</dt><dd>6 <small>章</small></dd></div>
              <div className="stat-cell"><dt>AI 追问</dt><dd>{quotaUsed} <small>次 / {meQuotaMeta.total}</small></dd></div>
              <div className="stat-cell"><dt>每日指引</dt><dd>31 <small>天连续</small></dd></div>
              <div className="stat-cell"><dt>学习文章</dt><dd>{learnReadSet.size} <small>篇已读</small></dd></div>
            </dl>
          </section>

          <section className="paper-card dashboard-section" aria-labelledby="charts-title">
            <div className="section-heading">
              <h2 className="section-title" id="charts-title"><span aria-hidden="true">📄</span>我的命盘与报告</h2>
              <Link className="view-all" to="/chart/new">新建命盘<span aria-hidden="true">＋</span></Link>
            </div>
            <div className="chart-grid">
              {chartList.map((c) => (
                // ChartReport 目前不消费 ?person 参数（跨页问题已上报），这里先降级为不带参数的入口
                <Link className="chart-item" key={c.id} to="/chart/demo/report">
                  <div className={`chart-art ${c.color}`}><span aria-hidden="true">{c.id === 'lin-yao' ? '📖' : c.id === 'mother' ? '⛰' : c.id === 'partner' ? '❤' : '💼'}</span></div>
                  <div className="chart-body">
                    <h3>{c.name} <span className="chart-relation">{c.relation}</span></h3>
                    <div className="chart-facts">
                      <span><span data-day-master={c.id}>{c.dm}</span>日主 · 月令 <span data-month-command={c.id}>{c.mc}</span> · 主题 {c.theme}</span>
                      <span>{c.birth} · {c.id === 'lin-yao' ? '杭州' : c.id === 'mother' ? '绍兴' : c.id === 'partner' ? '南京' : '温州'}</span>
                      <span>更新于 <time dateTime={c.updated}>{c.updated}</time></span>
                    </div>
                    <div className="chart-progress">
                      <span className="progress" role="progressbar" aria-label="阅读进度" aria-valuemin={0} aria-valuemax={10} aria-valuenow={Number(c.read.split('/')[0])} aria-valuetext={`已读 ${c.read} 章，共 10 章`}><i style={{ width: `${c.progress}%` }} /></span>
                      {c.read === '10/10' ? '已读完 10 / 10 章' : `已读 ${c.read} 章`}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          <section className="paper-card dashboard-section" aria-labelledby="activity-title">
            <div className="section-heading">
              <h2 className="section-title" id="activity-title"><span aria-hidden="true">⏱</span>最近活动</h2>
              <Link className="view-all" to="/me/orders">订单与额度<span aria-hidden="true">›</span></Link>
            </div>
            <ol className="activity-list">
              {activity.map((a, i) => (
                <li className="activity-item" key={i}>
                  <span className="activity-time"><time dateTime={a.time}>{a.time}</time></span>
                  <span className={`activity-tag${a.isOrder ? ' is-order' : ''}${a.isChart ? ' is-chart' : ''}`}>{a.tag}</span>
                  <span className="activity-text">
                    {a.text}
                    {/* 有链接的条目只渲染链接版一次（原来 em 渲染两遍），且站内跳转走 Link */}
                    {a.href ? <Link to={a.href}>{a.em}</Link> : <em>{a.em}</em>}
                    {a.sub}
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <section className="bottom-grid">
            <article className="paper-card recent-card" aria-labelledby="questions-title">
              <h2 id="questions-title"><span aria-hidden="true">💬</span>最近的 AI 追问</h2>
              <p style={{ margin: '0 0 12px', color: 'var(--ink-muted)', fontSize: 'var(--text-2xs)', lineHeight: 'var(--leading-snug)' }}>本月已用 {quotaUsed} / {meQuotaMeta.total} 次，剩余 {meQuotaMeta.remaining} 次。追问记录已同步到你的账户。</p>
              <table className="question-table">
                <thead>
                  <tr><th scope="col">问题</th><th scope="col">时间</th><th scope="col">状态</th></tr>
                </thead>
                <tbody>
                  {recentQuestions.map((q) => (
                    <tr key={q.q}>
                      <td>{q.q}</td>
                      {/* dateTime 合法格式：把「07-25 21:14」拼成 2026-07-25T21:14 */}
                      <td><time dateTime={`2026-${q.time.replace(' ', 'T')}`}>{q.time}</time></td>
                      <td className="answered"><span aria-hidden="true">✓</span>已回答</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Link className="card-footer-link" to="/chart/demo/chat">打开 AI 追问<span aria-hidden="true">›</span></Link>
            </article>

            <article className="paper-card privacy-card" aria-labelledby="privacy-title">
              <h2 id="privacy-title"><span aria-hidden="true">🛡</span>数据与隐私</h2>
              <p>排盘在你的浏览器本地完成，出生信息不上传服务器。账户数据只用于产品功能，不用于广告或第三方售卖。</p>
              <Link className="privacy-action" to="/me/settings#data-export">
                <span><strong>导出数据</strong><small>打包下载命盘、报告与追问记录</small></span>
                <span aria-hidden="true">›</span>
              </Link>
              <Link className="privacy-action" to="/me/settings#account">
                <span><strong>账户管理</strong><small>手机号、邮箱、密码与注销账户</small></span>
                <span aria-hidden="true">›</span>
              </Link>
              <Link className="privacy-action" to="/me/settings">
                <span><strong>设置与隐私</strong><small>登录设备、通知提醒与数据授权</small></span>
                <span aria-hidden="true">›</span>
              </Link>
            </article>
          </section>

          {/* 页脚标准免责一行（UI 规范 §5 全站统一口径） */}
          <p className="text-center mt-5 text-3xs text-ink-muted">所有命理内容仅供娱乐参考，不构成医疗、投资、法律或婚恋决策建议。</p>
        </div>
      </main>
    </div>
  )
}
