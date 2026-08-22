// ============================================================
// 文件作用：用户视角「订单与额度」页（/me/orders）—— 订阅卡 + 追问额度 + 订单历史 + 发票申请
// 使用方：  路由 /me/orders（由批次 5b 接入路由）
// 对外暴露：<Orders>
// 纪律：    shell 复用 Me.tsx 的 dashboard-shell/profile-sidebar/dashboard-main；
//           侧栏当前项=订单与额度；数据来自 mocks/meorders.ts 与 mocks/me.ts；
//           额度进度条带 aria-valuenow（无障碍）；AI 用量措辞不绝对化
// ============================================================

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { meUser } from '../../mocks/me'
import { meOrders, meQuotaMeta } from '../../mocks/meorders'
import { Button } from '../../components/ui/Button'
import { toast } from '../../components/ui/Toast'

// 订阅：按 meUser.membership 推导套餐名（free/monthly/yearly）；会员有效期用 meUser.membershipExpireAt
const PLAN_NAME: Record<string, string> = {
  free: '未订阅',
  monthly: '月度会员',
  yearly: '年度会员',
}

// 订单状态徽章映射（paid=已支付 / pending=进行中 / refunded=已退款）；
// tone 落地到徽标配色：green=默认绿、warn=金色警示、danger=红（is-* 类在 account.css）
const ORDER_STATUS: Record<string, { label: string; tone: 'green' | 'warn' | 'danger'; cls: string }> = {
  paid: { label: '已支付', tone: 'green', cls: '' },
  pending: { label: '进行中', tone: 'warn', cls: ' is-pending' },
  refunded: { label: '已退款', tone: 'danger', cls: ' is-refunded' },
}

export function Orders() {
  const [openOrder, setOpenOrder] = useState<string | null>(null)
  const activePlan = PLAN_NAME[meUser.membership] ?? '未订阅'
  // free 档没有「有效期」概念：相关段落整体隐藏
  const isFree = meUser.membership === 'free'
  // 有效期兜底写法统一：本文件内只在这里取一次
  const expireAt = meUser.membershipExpireAt ?? ''
  const used = meQuotaMeta.total - meQuotaMeta.remaining
  const usedPct = Math.round((used / meQuotaMeta.total) * 100)

  const toggleOrder = (id: string) => setOpenOrder((cur) => (cur === id ? null : id))

  return (
    <div className="dashboard-shell desktop-shell">
      <aside className="profile-sidebar">
        <div className="profile-summary">
          <div className="profile-avatar" aria-hidden="true">{meUser.nickname.slice(0, 1)}</div>
          <strong data-account-name>{meUser.nickname}</strong>
          <small><span>乙木</span>日主 · 月令 <span>申金</span></small>
          <div className="profile-contact">
            <span>138****6027</span>
            <span data-account-email>{meUser.email}</span>
          </div>
        </div>
        <nav className="side-nav" aria-label="账户导航">
          {/* 站内跳转一律走 Link（SPA 路由）；概览图标用正常图标，不再用 ░ 占位 */}
          <Link to="/me"><span className="icon" aria-hidden="true">🏠</span>概览</Link>
          <Link to="/chart/demo"><span className="icon" aria-hidden="true">📅</span>我的命盘</Link>
          <Link to="/chart/demo/report"><span className="icon" aria-hidden="true">📄</span>我的报告</Link>
          <Link to="/chart/demo/chat"><span className="icon" aria-hidden="true">💬</span>AI 追问</Link>
          <Link className="active" aria-current="page" to="/me/orders"><span className="icon" aria-hidden="true">💼</span>订单与额度</Link>
          <Link to="/me/settings"><span className="icon" aria-hidden="true">⚙</span>设置与隐私</Link>
        </nav>
        <div className="plan-card">
          <strong>{activePlan}</strong>
          {isFree ? (
            <span>当前无生效订阅</span>
          ) : (
            <span>有效期至 <time dateTime={expireAt}>{expireAt}</time></span>
          )}
          <div className="plan-actions">
            <Link className="btn btn-small" to="/pricing">查看权益</Link>
            <Link className="btn btn-small" to="/pricing">管理订阅</Link>
          </div>
        </div>
      </aside>

      <main className="dashboard-main">
        <div className="dashboard-content">
          <details className="mobile-profile-menu">
            <summary>账户与空间导航</summary>
            <div>
              <Link to="/me">概览</Link>
              <Link to="/chart/demo">我的命盘</Link>
              <Link to="/chart/demo/report">我的报告</Link>
              <Link to="/chart/demo/chat">AI 追问</Link>
              <Link to="/me/orders">订单与额度</Link>
              <Link to="/me/settings">设置与隐私</Link>
            </div>
          </details>

          <header className="welcome" id="orders-title">
            <div>
              <h1>订单与额度</h1>
              <p>管理你的订阅套餐、AI 追问额度与历史订单。</p>
            </div>
            <span className="meta-badge">
              <span aria-hidden="true">✓</span>{activePlan}
              {!isFree && ` · 有效期至 ${expireAt}`}
            </span>
          </header>

          {/* 订阅 / 会员卡 */}
          <section className="summary-grid" aria-label="订阅状态">
            <article className="paper-card summary-card">
              <div className="summary-label"><span aria-hidden="true">🧾</span>当前套餐</div>
              <span className="plan-badge"><span className="icon" aria-hidden="true">✓</span>{activePlan}</span>
              {!isFree && (
                <p className="quota-copy" style={{ margin: 'var(--space-2) 0 0' }}>有效期至 <time dateTime={expireAt}>{expireAt}</time></p>
              )}
              <p className="quota-copy">会员与 AI 追问额度随套餐生效。</p>
              <Link className="quota-link" to="/pricing">管理订阅<span aria-hidden="true">›</span></Link>
            </article>

            {/* 追问额度 */}
            <article className="paper-card summary-card quota-card" id="quota" style={{ scrollMarginTop: '6rem' }}>
              <div className="summary-label"><span aria-hidden="true">💬</span>追问额度</div>
              <p className="quota-lead">本月已用</p>
              <div className="quota-number">{used}<small> / {meQuotaMeta.total} 次</small></div>
              <div className="quota-meter-bar" role="progressbar" aria-label="本月追问额度" aria-valuemin={0} aria-valuemax={meQuotaMeta.total} aria-valuenow={used} aria-valuetext={`已用 ${used} 次，共 ${meQuotaMeta.total} 次`}><i style={{ width: `${usedPct}%` }} /></div>
              <p className="quota-copy">剩余 {meQuotaMeta.remaining} 次 · <time dateTime={meQuotaMeta.resetDay}>{meQuotaMeta.resetDay}</time> 重置</p>
              <Link className="quota-link" to="/chart/demo/chat">去追问<span aria-hidden="true">›</span></Link>
            </article>
          </section>

          {/* 订单历史 */}
          <section className="paper-card dashboard-section" aria-labelledby="orders-section-title">
            <div className="section-heading">
              <h2 className="section-title" id="orders-section-title"><span aria-hidden="true">💼</span>订单历史</h2>
            </div>
            <ul className="order-list">
              {meOrders.map((o) => {
                const st = ORDER_STATUS[o.status]
                const open = openOrder === o.id
                return (
                  <li key={o.id} id={`order-${o.id}`} style={{ scrollMarginTop: '6rem' }} className={`order-item${o.status === 'refunded' ? ' is-refunded' : ''}${open ? ' is-open' : ''}`}>
                    <button
                      type="button"
                      className="order-head"
                      aria-expanded={open}
                      onClick={() => toggleOrder(o.id)}
                    >
                      <span className="order-mark" aria-hidden="true">{o.status === 'refunded' ? '⤾' : '✓'}</span>
                      <span className="order-main">
                        <strong>{o.item}</strong>
                        <small>{o.id} · <time dateTime={o.date}>{o.date}</time></small>
                      </span>
                      <span className="order-amount">¥{o.amount}</span>
                      {/* 状态徽标配色由 ORDER_STATUS.cls 落地（pending=金、refunded=红） */}
                      <span className={`order-status${st.cls}`}>{st.label}</span>
                      <span className="order-toggle" aria-hidden="true">{open ? '▲' : '▼'}</span>
                    </button>
                    {open && (
                      <div className="order-detail">
                        <dl className="order-facts">
                          <div>
                            <dt>订单号</dt>
                            <dd className="serial">{o.id}</dd>
                          </div>
                          <div>
                            <dt>下单时间</dt>
                            <dd><time dateTime={o.date}>{o.date}</time></dd>
                          </div>
                          <div>
                            <dt>金额</dt>
                            <dd>¥{o.amount}</dd>
                          </div>
                          <div>
                            <dt>状态</dt>
                            <dd>{st.label}</dd>
                          </div>
                        </dl>
                        <p className="account-note"><span className="icon" aria-hidden="true">ℹ</span>{o.detail}</p>
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
          </section>

          {/* 发票 / 账单：占位入口，未接入真实开票流程 */}
          <section className="paper-card dashboard-section" aria-labelledby="orders-invoice-title">
            <div className="section-heading">
              <h2 className="section-title" id="orders-invoice-title"><span aria-hidden="true">🧾</span>发票与账单</h2>
            </div>
            <p>对已完成支付的会员订单可申请电子发票，发票将发送到账户邮箱。</p>
            <p className="account-note"><span className="icon" aria-hidden="true">ℹ</span>演示环境暂不开票，点击按钮仅提示。</p>
            <Button variant="secondary" onClick={() => toast.info('发票申请即将上线，当前为演示预览')}>申请发票</Button>
          </section>
        </div>
      </main>
    </div>
  )
}