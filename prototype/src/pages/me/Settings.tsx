// ============================================================
// 文件作用：用户视角「设置与隐私」页（/me/settings）—— 账户 / 登录安全 / 通知授权 / 数据导出 / 危险区
// 使用方：  路由 /me/settings
// 对外暴露：<Settings>
// 纪律：    shell 复用 Me.tsx 的 dashboard-shell/profile-sidebar/dashboard-main；
//           所有可写表单状态用 useState 本地，不改任何全局；开关用 role=switch + aria-checked；
//           本页局部样式在 styles/legacy/account.css §10（原组件内 <style> 已迁出，取值走 token）；
//           开关切换 toast 必须带上开关名；危险操作走 ConfirmModal 二次确认；
//           信息减负（2026-08-22 六律）：页尾 90 字隐私声明收进 FoldNote 默认折叠（律三）；
//           改密 hint 保留内联短句 + title 悬浮展开（≤40 字合规）；
//           侧栏补「一行状态+链接」plan-card（与 Me/Orders 三页统一形态）
// ============================================================

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { meUser } from '../../mocks/me'
import { meLoginDevices, meNotificationSettings, meDataExport, meAccountDanger } from '../../mocks/mesettings'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { ConfirmModal } from '../../components/ui/ConfirmModal'
import { FoldNote } from '../../components/ui/FoldNote'
import { toast } from '../../components/ui/Toast'
import { Icon } from '../../components/ui/Icon'
import { LockIcon } from '../../components/ui/LockIcon'

// 会员档文案：与 Me/Orders 两页同一推导口径（monthly=月度 / yearly=年度）
const PLAN_NAME: Record<string, string> = {
  free: '未订阅',
  monthly: '月度会员',
  yearly: '年度会员',
}

export function Settings() {
  // 账户信息「修改」按钮：真实编辑不在此批，仅 toast 反馈
  const notifyPending = (what: string) => toast.info(`${what}编辑功能即将上线，当前为演示预览`)

  // 修改密码表单（本地 state 演示；真实提交不在此批）
  const [oldPwd, setOldPwd] = useState('')
  const [newPwd, setNewPwd] = useState('')
  const [confirmPwd, setConfirmPwd] = useState('')
  const changePwd = () => {
    if (!oldPwd || !newPwd || !confirmPwd) {
      toast.error('请完整填写旧密码与两次新密码')
      return
    }
    if (newPwd !== confirmPwd) {
      toast.error('两次输入的新密码不一致')
      return
    }
    if (newPwd.length < 6) {
      toast.error('新密码至少 6 位')
      return
    }
    toast.success('密码已更新（演示环境不真正保存）')
    setOldPwd('')
    setNewPwd('')
    setConfirmPwd('')
  }

  // 登录设备：本地记录已移除的设备
  const [devices, setDevices] = useState(meLoginDevices)
  const logoutDevice = (id: string) => {
    setDevices((cur) => cur.filter((d) => d.id !== id))
    toast.success('已在该设备退出登录')
  }

  // 通知与授权开关（role=switch + aria-checked）：反馈必须带上开关名，避免「已开启」不知开了什么
  const [switches, setSwitches] = useState(
    Object.fromEntries(meNotificationSettings.map((s) => [s.key, s.defaultOn])),
  )
  const toggleSwitch = (key: string) => {
    const setting = meNotificationSettings.find((s) => s.key === key)
    const next = !switches[key]
    setSwitches((cur) => ({ ...cur, [key]: next }))
    toast.info(next ? `已开启「${setting?.label ?? key}」` : `已关闭「${setting?.label ?? key}」`)
  }

  // 数据导出
  const onExport = () => toast.success('已开始导出，下载链接稍后发到你的邮箱')

  // 危险区：注销账户（ConfirmModal 二次确认）
  const [logoutOpen, setLogoutOpen] = useState(false)
  const onConfirmLogout = () => {
    setLogoutOpen(false)
    toast.info('注销申请已提交，将在 1 个工作日内处理')
  }

  return (
    <div className="dashboard-shell desktop-shell">
      <aside className="profile-sidebar">
        <div className="profile-summary">
          <div className="profile-avatar" aria-hidden="true">{meUser.nickname.slice(0, 1)}</div>
          <strong data-account-name>{meUser.nickname}</strong>
          <div className="profile-contact">
            <span>138****6027</span>
            <span data-account-email>{meUser.email}</span>
            <span>注册于 <time dateTime="2026-04-02">2026-04-02</time></span>
          </div>
        </div>
        <nav className="side-nav" aria-label="账户导航">
          {/* 站内跳转一律走 Link（SPA 路由），与 Me/Orders 两页保持一致 */}
          <Link to="/me"><Icon name="mountain" />概览</Link>
          <Link to="/chart/demo"><Icon name="calendar" />我的命盘</Link>
          <Link to="/chart/demo/report"><Icon name="document" />我的报告</Link>
          <Link to="/chart/demo/chat"><Icon name="chat" />AI 追问</Link>
          <Link to="/me/orders"><Icon name="briefcase" />订单与额度</Link>
          <Link className="active" aria-current="page" to="/me/settings"><Icon name="gear" />设置与隐私</Link>
        </nav>
        {/* 三页侧栏统一（2026-08-22 信息减负）：补「一行状态+链接」plan-card，
            形态与改后的 Me/Orders 一致（本页无其他会员展示处，带有效期） */}
        <div className="plan-card">
          <strong>{PLAN_NAME[meUser.membership] ?? '未订阅'}</strong>
          {meUser.membership !== 'free' && (
            <span>有效期至 <time dateTime={meUser.membershipExpireAt}>{meUser.membershipExpireAt}</time></span>
          )}
          <div className="plan-actions">
            <Link className="btn btn-small" to="/pricing">查看权益</Link>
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

          <header className="welcome" id="settings-title">
            <div>
              <h1>设置与隐私</h1>
              <p>管理账户信息、登录安全、通知授权与数据导出</p>
            </div>
            <span className="meta-badge"><LockIcon size={12} />数据仅用于产品功能</span>
          </header>

          {/* 账户 */}
          <section className="paper-card dashboard-section" id="account" aria-labelledby="settings-account" style={{ scrollMarginTop: '6rem' }}>
            <div className="section-heading">
              <h2 className="section-title" id="settings-account"><Icon name="user" />账户</h2>
            </div>
            <dl className="stat-row" style={{ gridTemplateColumns: 'repeat(3, minmax(0,1fr))' }}>
              <div className="stat-cell">
                <dt>昵称</dt>
                <dd className="cell-value dd-mark">{meUser.nickname}
                  <button type="button" className="order-link" onClick={() => notifyPending('昵称')}>修改</button>
                </dd>
              </div>
              <div className="stat-cell">
                <dt>邮箱</dt>
                <dd className="cell-value dd-mark">{meUser.email}
                  <button type="button" className="order-link" onClick={() => notifyPending('邮箱')}>修改</button>
                </dd>
              </div>
              <div className="stat-cell">
                <dt>手机号</dt>
                <dd className="cell-value dd-mark">138****6027
                  <button type="button" className="order-link" onClick={() => notifyPending('手机号')}>修改</button>
                </dd>
              </div>
            </dl>
          </section>

          {/* 登录与安全 */}
          <section className="paper-card dashboard-section" aria-labelledby="settings-security">
            <div className="section-heading">
              <h2 className="section-title" id="settings-security"><LockIcon size={15} />登录与安全</h2>
            </div>

            <h3 className="settings-sub">修改密码</h3>
            <div className="settings-form">
              <div className="settings-form-field">
                <Input type="password" label="旧密码" placeholder="输入当前密码" value={oldPwd} onChange={(e) => setOldPwd(e.target.value)} autoComplete="current-password" />
              </div>
              <div className="settings-form-field">
                <Input type="password" label="新密码" placeholder="至少 6 位" value={newPwd} onChange={(e) => setNewPwd(e.target.value)} autoComplete="new-password" />
              </div>
              <div className="settings-form-field">
                <Input type="password" label="确认新密码" placeholder="再输入一次新密码" value={confirmPwd} onChange={(e) => setConfirmPwd(e.target.value)} autoComplete="new-password" />
              </div>
              <div className="settings-form-field">
                <Button variant="secondary" onClick={changePwd}>更新密码</Button>
                {/* 律三：短句（14 字 ≤ 40）内联合规；悬浮 title 提供展开后的完整口径 */}
                <p className="settings-form-hint" title="更新后，其它已登录设备需重新验证；敏感操作（改密、注销）会再次要求输入密码。">更新后，其它已登录设备需重新验证。</p>
              </div>
            </div>

            <h3 className="settings-sub">登录设备</h3>
            <ul className="device-list">
              {devices.map((d) => (
                <li key={d.id} className="device-row">
                  <span className="device-icon"><Icon name="monitor" size={18} /></span>
                  <span className="device-main">
                    <strong>{d.name}</strong>
                    {d.current && <em className="device-current">当前设备</em>}
                    <small>最近活跃：{d.lastActive}</small>
                  </span>
                  {!d.current && <Button variant="ghost" size="sm" onClick={() => logoutDevice(d.id)}>退出</Button>}
                </li>
              ))}
            </ul>
          </section>

          {/* 通知与隐私 */}
          <section className="paper-card dashboard-section" aria-labelledby="settings-notify">
            <div className="section-heading">
              <h2 className="section-title" id="settings-notify"><Icon name="bell" />通知与隐私</h2>
            </div>
            <ul className="switch-list">
              {meNotificationSettings.map((s) => (
                <li key={s.key} className="switch-row">
                  <div className="switch-copy">
                    <strong>{s.label}</strong>
                    <small>{s.hint}</small>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={switches[s.key]}
                    aria-label={s.label}
                    className={`toggle-switch${switches[s.key] ? ' is-on' : ''}`}
                    onClick={() => toggleSwitch(s.key)}
                  >
                    <span className="toggle-knob" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
            {/* 律三：90 字隐私声明收进 FoldNote 默认折叠（展开可达，不再常驻正文流） */}
            <FoldNote title="数据与隐私说明">
              <p>
                排盘在你的浏览器本地完成，出生信息仅保存在你的浏览器中、不上传服务器；账户数据仅用于产品功能，不用于广告或第三方售卖。匿名调研授权默认关闭，需你主动开启。
              </p>
            </FoldNote>
          </section>

          {/* 数据导出 */}
          <section className="paper-card dashboard-section" id="data-export" aria-labelledby="settings-export">
            <div className="section-heading">
              <h2 className="section-title" id="settings-export"><Icon name="box" />数据导出</h2>
            </div>
            <p className="settings-copy">{meDataExport.desc}</p>
            <Button variant="primary" onClick={onExport}>导出数据</Button>
          </section>

          {/* 危险区：注销账户 */}
          <section className="paper-card dashboard-section danger-zone" aria-labelledby="settings-danger">
            <div className="section-heading">
              <h2 className="section-title" id="settings-danger"><Icon name="alert" className="text-red" />危险区</h2>
            </div>
            <div className="settings-danger-row">
              <p className="settings-copy">{meAccountDanger.desc}</p>
              <Button variant="danger" onClick={() => setLogoutOpen(true)}>注销账户</Button>
            </div>
          </section>
        </div>
      </main>

      <ConfirmModal
        open={logoutOpen}
        title="确认注销账户？"
        description={meAccountDanger.desc}
        confirmText="确认注销"
        cancelText="再想想"
        danger
        onConfirm={onConfirmLogout}
        onCancel={() => setLogoutOpen(false)}
      />
    </div>
  )
}