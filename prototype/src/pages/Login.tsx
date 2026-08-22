// ============================================================
// 文件作用：登录页（1:1 复刻旧项目 login.html，含 register 切换）
// 使用方：  路由 /login
// 对外暴露：<Login>
// 纪律：    auth-page / auth-shell / auth-intro / auth-panel / oauth-row / auth-divider / auth-tabs / auth-form / auth-field / auth-input-shell / password-toggle / code-button / terms-label 全部 1:1 复刻
// 扩展：    密码/验证码/重置表单已加内联校验与 SPA 跳转（不再无校验直连 /me）；密码可显示/隐藏；重置成功显示回执；
//           「创建一个新账户」为诚实占位（注册尚未上线，点击 toast 说明，不再挂无人读取的 ?register=1 死链）；
//           Apple 登录继续前必须勾选《服务条款》；「获取验证码」先校验手机号格式再进入倒计时；
//           登录方式 Tab 带 role=tabpanel 关联与 ←/→ 方向键切换；微信二维码配 mm:ss 真实倒计时；
//           信息减负批次G2（2026-08-22）：账号密码/验证码主表单上移为主，微信/Apple 第三方登录
//           降为表单下方「其他登录方式」分组（描边按钮，入口不减只降层级）；登录成功回跳来意页
//           （location.state.redirectTo 优先，缺省 /me，律五路径闭环）
// ============================================================

import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { toast } from '../components/ui/Toast'
import { Icon } from '../components/ui/Icon'
import { LockIcon } from '../components/ui/LockIcon'

export function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const [view, setView] = useState<'main' | 'wechat' | 'apple' | 'reset'>('main')
  const [tab, setTab] = useState<'password' | 'code'>('password')
  const [agreed, setAgreed] = useState(false)
  const [sending, setSending] = useState(false)
  const [countdown, setCountdown] = useState(0)
  // 显示密码：切换密码框 text / password
  const [showPassword, setShowPassword] = useState(false)
  // 重置回执：发送成功后才显示确认块
  const [resetSent, setResetSent] = useState(false)
  // 内联校验错误：键为 data-error-for 字段名，值为提示文案
  const [errors, setErrors] = useState<Record<string, string>>({})

  // 清空所有内联错误
  const clearErrors = () => setErrors({})

  // —— 微信二维码倒计时：进入微信视图时从 5:00 开始递减，到 0 提示过期，刷新重置 ——
  const QR_TOTAL_SECONDS = 300
  const [qrSecondsLeft, setQrSecondsLeft] = useState(QR_TOTAL_SECONDS)
  useEffect(() => {
    if (view !== 'wechat') return
    setQrSecondsLeft(QR_TOTAL_SECONDS)
    const timer = window.setInterval(() => {
      setQrSecondsLeft((s) => (s > 0 ? s - 1 : 0))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [view])
  // mm:ss 格式（分钟不补零，对齐「有效期 5:00」的读法）
  const qrTimeLabel = `${Math.floor(qrSecondsLeft / 60)}:${String(qrSecondsLeft % 60).padStart(2, '0')}`

  // 验证码倒计时：仅在校验通过后启动
  const handleSendCode = () => {
    // 先校验手机号格式，不合格则内联报错且不进入倒计时
    const phoneInput = document.getElementById('login-phone') as HTMLInputElement | null
    const phone = (phoneInput?.value ?? '').trim()
    if (!/^1\d{10}$/.test(phone)) {
      setErrors({ 'login-phone': phone ? '请输入 11 位有效手机号' : '请先输入手机号' })
      phoneInput?.focus()
      return
    }
    clearErrors()
    setSending(true)
    setCountdown(60)
    const id = window.setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          window.clearInterval(id)
          setSending(false)
          return 0
        }
        return c - 1
      })
    }, 1000)
  }

  // 登录方式 Tab：←/→ 在两个 Tab 间循环切换并把焦点移过去（§8 键盘可操作）
  const TAB_KEYS = ['password', 'code'] as const
  const handleTablistKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    const idx = TAB_KEYS.indexOf(tab)
    const nextKey = TAB_KEYS[(idx + (e.key === 'ArrowRight' ? 1 : TAB_KEYS.length - 1)) % TAB_KEYS.length]
    setTab(nextKey)
    document.getElementById(`login-tab-${nextKey}`)?.focus()
  }

  // 邮箱格式：简单正则校验
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

  // 登录成功回跳（律五路径闭环）：优先回跳来意页（跳转登录方通过 location.state.redirectTo 携带），
  // 缺省回「我的空间」；本批只支持读取，各页传 state 属后续批次
  const navigateAfterLogin = () => {
    const redirectTo = (location.state as { redirectTo?: string } | null)?.redirectTo
    navigate(redirectTo ?? '/me')
  }

  // 密码登录提交：校验邮箱 + 密码，通过后跳转
  const handlePasswordSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const email = String(fd.get('email') ?? '').trim()
    const password = String(fd.get('password') ?? '')
    const next: Record<string, string> = {}
    if (!email) next['login-email'] = '请输入邮箱'
    else if (!EMAIL_RE.test(email)) next['login-email'] = '邮箱格式不正确'
    if (!password) next['login-password'] = '请输入密码'
    else if (password.length < 8) next['login-password'] = '密码至少 8 个字符'
    setErrors(next)
    if (Object.keys(next).length > 0) return
    clearErrors()
    navigateAfterLogin()
  }

  // 验证码登录提交：校验手机号 + 6 位数字验证码
  const handleCodeSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const phone = String(fd.get('phone') ?? '').trim()
    const code = String(fd.get('code') ?? '')
    const next: Record<string, string> = {}
    if (!/^1\d{10}$/.test(phone)) next['login-phone'] = '请输入 11 位有效手机号'
    if (!/^\d{6}$/.test(code)) next['login-code'] = '请输入 6 位数字验证码'
    setErrors(next)
    if (Object.keys(next).length > 0) return
    clearErrors()
    navigateAfterLogin()
  }

  // 重置密码提交：校验邮箱 → 显示回执
  const handleResetSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const email = String(fd.get('resetEmail') ?? '').trim()
    if (!email) { setErrors({ 'reset-email': '请输入注册邮箱' }); return }
    if (!EMAIL_RE.test(email)) { setErrors({ 'reset-email': '邮箱格式不正确' }); return }
    setErrors({})
    setResetSent(true)
  }

  return (
    <main className="auth-page">
      <img className="decor-bamboo" src="/assets/bamboo.svg" alt="" />
      <img className="decor-mountains" src="/assets/mountains.svg" alt="" />
      <div className="desktop-shell auth-shell">
        <section className="auth-intro" aria-labelledby="login-intro-title">
          <span className="auth-kicker"><LockIcon size={14} />账户入口</span>
          <h1 id="login-intro-title">回到你的<br />清晰空间</h1>
          <p>命盘、报告、追问记录与每日指引都在账户里。换一台设备登录，进度会接着上次的位置继续。</p>
          <div className="auth-points">
            <div className="auth-point"><Icon name="document" /><div><strong>报告集中管理</strong><span>已生成的命盘与报告按人分组，阅读位置自动记住。</span></div></div>
            <div className="auth-point"><Icon name="briefcase" /><div><strong>权益与额度清楚可见</strong><span>会员有效期、追问额度、订单与发票都有独立页面。</span></div></div>
            <div className="auth-point"><Icon name="gear" /><div><strong>排盘在本地完成</strong><span>出生信息在你的浏览器里计算，不上传服务器。</span></div></div>
          </div>
        </section>

        <section className="paper-card auth-panel" aria-labelledby="login-title" data-auth-panel>
          <header className="auth-panel-head">
            <h2 id="login-title">登录</h2>
            <p>使用邮箱密码或手机验证码登录，继续你的命盘与报告</p>
          </header>

          {view === 'main' && (
            <div data-auth-view="main">
              {/* 信息减负批次G2（律二）：账号密码/验证码是主登录方式，Tab+表单上移为面板主体；
                  微信/Apple 第三方登录降为下方「其他登录方式」分组（描边按钮，入口不减只降层级） */}
              <div className="auth-tabs" role="tablist" aria-label="登录方式" onKeyDown={handleTablistKeyDown}>
                <button
                  className="auth-tab" type="button" role="tab"
                  aria-selected={tab === 'password'} aria-controls="login-panel-password"
                  tabIndex={tab === 'password' ? 0 : -1}
                  onClick={() => setTab('password')} id="login-tab-password">密码登录</button>
                <button
                  className="auth-tab" type="button" role="tab"
                  aria-selected={tab === 'code'} aria-controls="login-panel-code"
                  tabIndex={tab === 'code' ? 0 : -1}
                  onClick={() => setTab('code')} id="login-tab-code">验证码登录</button>
              </div>

              {tab === 'password' && (
                <form className="auth-form" data-auth-form="login" noValidate role="tabpanel" id="login-panel-password" aria-labelledby="login-tab-password" onSubmit={handlePasswordSubmit}>
                  <div className="auth-field">
                    <label htmlFor="login-email">邮箱</label>
                    <div className="auth-input-shell"><Icon name="mail" /><input id="login-email" name="email" type="email" placeholder="name@example.com" required onChange={clearErrors} /><span /></div>
                    <p className="field-error" id="login-email-error" data-error-for="login-email" aria-live="polite">{errors['login-email']}</p>
                  </div>
                  <div className="auth-field">
                    <label htmlFor="login-password">密码</label>
                    <div className="auth-input-shell"><LockIcon size={14} /><input id="login-password" name="password" type={showPassword ? 'text' : 'password'} placeholder="至少 8 个字符" minLength={8} required onChange={clearErrors} /><button className="password-toggle" type="button" aria-controls="login-password" aria-pressed={showPassword} onClick={() => setShowPassword((v) => !v)}>{showPassword ? '隐藏' : '显示'}</button></div>
                    <p className="field-error" id="login-password-error" data-error-for="login-password" aria-live="polite">{errors['login-password']}</p>
                  </div>
                  <div className="auth-form-row">
                    <label className="terms-label" htmlFor="login-remember"><input id="login-remember" type="checkbox" defaultChecked /><span>记住登录状态 30 天</span></label>
                    <button className="text-button" type="button" onClick={() => setView('reset')}>忘记密码？</button>
                  </div>
                  <button className="btn btn-primary auth-submit" type="submit">登录</button>
                  <p className="auth-status" id="login-status" data-auth-status role="status" aria-live="polite" />
                </form>
              )}

              {tab === 'code' && (
                <form className="auth-form" data-code-login noValidate role="tabpanel" id="login-panel-code" aria-labelledby="login-tab-code" onSubmit={handleCodeSubmit}>
                  <div className="auth-field">
                    <label htmlFor="login-phone">手机号</label>
                    <div className="auth-input-shell"><Icon name="user" /><input id="login-phone" name="phone" type="tel" inputMode="numeric" maxLength={11} placeholder="11 位手机号" required onChange={clearErrors} /><span /></div>
                    <p className="field-error" id="login-phone-error" data-error-for="login-phone" aria-live="polite">{errors['login-phone']}</p>
                  </div>
                  <div className="auth-field">
                    <label htmlFor="login-code">短信验证码</label>
                    <div className="auth-input-shell"><Icon name="shield" /><input id="login-code" name="code" type="text" inputMode="numeric" maxLength={6} placeholder="6 位数字" required onChange={clearErrors} /><button className="code-button" type="button" disabled={sending} onClick={handleSendCode}>{sending ? `${countdown} 秒后重发` : '获取验证码'}</button></div>
                    <p className="field-error" id="login-code-error" data-error-for="login-code" aria-live="polite">{errors['login-code']}</p>
                  </div>
                  <p className="auth-hint">首次在新设备登录会收到一封安全提醒邮件，可在设置里查看登录设备。</p>
                  <button className="btn btn-primary auth-submit" type="submit">登录</button>
                  <p className="auth-status" data-code-status role="status" aria-live="polite" />
                </form>
              )}

              {/* 注册尚未上线：诚实占位（toast 说明），替换原先无人读取的 ?register=1 死链 */}
              <p className="auth-switch">还没有账户？ <button className="text-button" type="button" onClick={() => toast.info('注册即将上线，敬请期待')}>创建一个新账户</button></p>
              <div className="auth-divider">其他登录方式</div>
              <div className="oauth-row">
                <button className="oauth-button" type="button" onClick={() => setView('wechat')}>
                  <span className="oauth-mark" aria-hidden="true">微</span>微信登录
                </button>
                <button className="oauth-button" type="button" onClick={() => setView('apple')}>
                  <span className="oauth-mark oauth-mark-apple" aria-hidden="true">
                    <svg className="oauth-glyph" viewBox="0 0 24 24" aria-hidden="true"><path d="M16.4 1.4c0 1.1-.4 2.2-1.1 3-.8.9-2 1.6-3 1.5-.1-1 .4-2.2 1.1-2.9.7-.8 2-1.5 3-1.6zM20.9 8.3c-.1.1-2.2 1.2-2.1 3.7 0 2.9 2.5 3.8 2.6 3.9 0 .1-.4 1.3-1.3 2.7-.8 1.1-1.6 2.3-2.9 2.3-1.3 0-1.7-.8-3.2-.8s-1.9.7-3.1.8c-1.3 0-2.2-1.2-3-2.4-1.8-2.5-3.1-7.1-1.3-10.2.9-1.5 2.5-2.5 4.2-2.5 1.2 0 2.4.8 3.1.8.8 0 2.2-1 3.7-.9.6 0 2.4.2 3.5 1.9z" /></svg>
                  </span>Apple 登录
                </button>
              </div>
              {/* 合规必须保留的条款句：视觉降级为小号次级色（auth.css 去 border-top），位置放最底覆盖全部登录方式 */}
              <p className="auth-legal">登录即表示你同意<button className="text-button" type="button" onClick={() => toast.info('服务条款文档即将上线')}>《服务条款》</button>与<button className="text-button" type="button" onClick={() => toast.info('隐私政策文档即将上线')}>《隐私政策》</button>。你可以随时导出或删除全部数据。</p>
            </div>
          )}

          {view === 'reset' && (
            <div data-auth-view="reset">
              <button className="auth-back" type="button" onClick={() => setView('main')}><Icon name="back" size={14} />返回登录</button>
              <div className="auth-view-head">
                <h3>重置密码</h3>
                <p>填写注册邮箱，我们会发送一条有效期 10 分钟的重置链接。</p>
              </div>
              <form className="auth-form" data-reset-form noValidate onSubmit={handleResetSubmit}>
                <div className="auth-field">
                  <label htmlFor="reset-email">注册邮箱</label>
                  <div className="auth-input-shell"><Icon name="mail" /><input id="reset-email" name="resetEmail" type="email" placeholder="name@example.com" required onChange={clearErrors} /><span /></div>
                  <p className="field-error" id="reset-email-error" data-error-for="reset-email" aria-live="polite">{errors['reset-email']}</p>
                </div>
                <button className="btn btn-primary auth-submit" type="submit"><Icon name="mail" />发送重置链接</button>
              </form>
              <div data-reset-receipt hidden={!resetSent}>
                <div className="auth-receipt">
                  <strong><Icon name="check" size={14} /><span data-reset-line>重置链接已发送</span></strong>
                  <p>没收到可以先看垃圾邮件目录，或联系 support@zhiming.app。</p>
                </div>
              </div>
              <p className="auth-status" data-reset-status role="status" aria-live="polite" />
            </div>
          )}

          {view === 'wechat' && (
            <div data-auth-view="wechat">
              <button className="auth-back" type="button" onClick={() => setView('main')}><Icon name="back" size={14} />返回登录</button>
              <div className="auth-view-head">
                <h3>微信扫码登录</h3>
                <p>用微信扫描下方二维码，在手机上点「确认登录」即可进入账户。</p>
              </div>
              <div className="qr-frame">
                <div className="qr-shot" role="img" aria-label="微信登录二维码">
                  <svg viewBox="0 0 25 25" style={{ width: '100%', height: '100%' }} role="presentation">
                    <rect x="0" y="0" width="7" height="1" fill="currentColor" /><rect x="0" y="6" width="7" height="1" fill="currentColor" /><rect x="0" y="1" width="1" height="5" fill="currentColor" /><rect x="6" y="1" width="1" height="5" fill="currentColor" /><rect x="2" y="2" width="3" height="3" fill="currentColor" />
                    <rect x="18" y="0" width="7" height="1" fill="currentColor" /><rect x="18" y="6" width="7" height="1" fill="currentColor" /><rect x="18" y="1" width="1" height="5" fill="currentColor" /><rect x="24" y="1" width="1" height="5" fill="currentColor" /><rect x="20" y="2" width="3" height="3" fill="currentColor" />
                    <rect x="0" y="18" width="7" height="1" fill="currentColor" /><rect x="0" y="24" width="7" height="1" fill="currentColor" /><rect x="0" y="19" width="1" height="5" fill="currentColor" /><rect x="6" y="19" width="1" height="5" fill="currentColor" /><rect x="2" y="20" width="3" height="3" fill="currentColor" />
                    {Array.from({ length: 25 * 25 }).map((_, i) => {
                      const x = i % 25; const y = Math.floor(i / 25)
                      if ((x < 8 && y < 8) || (x > 16 && y < 8) || (x < 8 && y > 16)) return null
                      return (((x * 7 + y * 13) % 5) > 2) ? <rect key={i} x={x} y={y} width="1" height="1" fill="currentColor" /> : null
                    })}
                  </svg>
                </div>
                <p className="qr-meta">
                  {qrSecondsLeft > 0
                    ? <>二维码有效期 <b>{qrTimeLabel}</b></>
                    : '二维码已过期，请点击下方刷新'}
                </p>
                <button className="btn btn-small" type="button" onClick={() => { setQrSecondsLeft(QR_TOTAL_SECONDS); toast.success('二维码已刷新') }}><Icon name="refresh" />刷新二维码</button>
              </div>
              <p className="auth-hint is-spaced">授权后我们只会获取你的微信昵称与头像，不会获取好友关系或聊天内容。</p>
              <p className="auth-switch">无法扫码？<button className="text-button" type="button" onClick={() => { setView('main'); setTab('code') }}>改用手机验证码登录</button></p>
            </div>
          )}

          {view === 'apple' && (
            <div data-auth-view="apple">
              <button className="auth-back" type="button" onClick={() => setView('main')}><Icon name="back" size={14} />返回登录</button>
              <div className="auth-view-head">
                <h3>使用 Apple 账户登录</h3>
                <p>Apple 会向 知命 Clarity 提供你的姓名与一个邮箱地址。你可以选择隐藏真实邮箱，我们只用它发送账户与账单邮件。</p>
              </div>
              <div className="auth-receipt">
                <strong><Icon name="shield" />将要共享的信息</strong>
                <p>姓名（可编辑） · 邮箱（可选择隐藏） · 不包含通讯录、位置或健康数据。</p>
              </div>
              <div className="auth-form is-spaced">
                <label className="terms-label" htmlFor="apple-hide-email"><input id="apple-hide-email" type="checkbox" defaultChecked /><span>隐藏我的真实邮箱，改用 Apple 转发地址</span></label>
                <label className="terms-label" htmlFor="apple-terms-register"><input id="apple-terms-register" type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} /><span>我已阅读并同意<button className="text-button" type="button" onClick={() => toast.info('服务条款文档即将上线')}>《服务条款》</button>与<button className="text-button" type="button" onClick={() => toast.info('隐私政策文档即将上线')}>《隐私政策》</button>。</span></label>
                <button
                  className="btn btn-primary auth-submit" type="button"
                  onClick={() => {
                    // 继续 = 模拟 Apple 授权成功；未勾选条款时拦截并给出可见反馈（不静默）
                    if (!agreed) { toast.error('请先阅读并同意《服务条款》与《隐私政策》'); return }
                    navigateAfterLogin()
                  }}
                >继续</button>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
