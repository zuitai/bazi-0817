// ============================================================
// 文件作用：用户端全局外壳（跳转链接、公告条、桌面导航、移动抽屉、页脚与底部导航）
// 使用方：  用户端所有页面
// 对外暴露：<UserLayout>
// 说明：    公告条关闭持久化(localStorage 按版本) + 抽屉焦点陷阱(useOverlay) + 页脚免责统一 + 未登录 CTA 分支；
//           首个可聚焦元素是 skip-link（Tab 直达 #main 主内容，样式见 components.css）；
//           移动抽屉用 data-state 驱动 translateX 过渡（不再 hidden 瞬切），常驻 DOM 保证动画可播
// ============================================================

import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { LanguageSwitcher } from '../components/ui/LanguageSwitcher'
import { ToastHost, toast } from '../components/ui/Toast'
import { useOverlay } from '../components/ui/useOverlay'

type RouteKey = 'home' | 'chart' | 'report' | 'fortune' | 'daily' | 'learn' | 'create' | 'ai' | 'compat' | 'dashboard'

type RouteItem = {
  key: RouteKey
  label: string
  shortLabel: string
  to: string
  icon: string
}

const primaryItems: RouteItem[] = [
  { key: 'chart', label: '命盘', shortLabel: '命盘', to: '/chart/demo', icon: 'user' },
  { key: 'report', label: '报告', shortLabel: '报告', to: '/chart/demo/report', icon: 'document' },
  // 大运流年：信息减负律五补入（原全站无入口的孤儿页 ChartFortune 的第 1 个入口；
  // 第 2 入口由 G3 批在 ChartDetail 动作区补）。放在「报告」之后，与命盘域聚组。
  { key: 'fortune', label: '大运流年', shortLabel: '大运', to: '/chart/demo/fortune', icon: 'chart' },
  { key: 'daily', label: '每日指引', shortLabel: '每日', to: '/daily', icon: 'leaf' },
  { key: 'learn', label: '学习中心', shortLabel: '学习', to: '/learn', icon: 'book' },
]

const drawerItems: RouteItem[] = [
  { key: 'home', label: '首页', shortLabel: '首页', to: '/', icon: 'mountain' },
  ...primaryItems,
  { key: 'ai', label: 'AI 追问', shortLabel: '追问', to: '/chart/demo/chat', icon: 'chat' },
  { key: 'compat', label: '关系合盘', shortLabel: '合盘', to: '/compat', icon: 'heart' },
  { key: 'create', label: '创建命盘', shortLabel: '创建', to: '/chart/new', icon: 'calendar' },
  { key: 'dashboard', label: '我的空间', shortLabel: '我的', to: '/me', icon: 'user' },
]

// 移动端保持旧版的四个一级入口，报告与其他入口放在抽屉中。
// 大运流年不进底部 4-tab：UI 规范 §2 定死「移动端底部 4-tab」布局与节奏，
// 加第 5 项会破坏既定规格；移动端经抽屉（drawerItems 已含）可达，满足律五「至少 2 入口」。
const bottomItems: RouteItem[] = [
  { key: 'home', label: '首页', shortLabel: '首页', to: '/', icon: 'mountain' },
  { key: 'chart', label: '命盘', shortLabel: '命盘', to: '/chart/demo', icon: 'user' },
  { key: 'daily', label: '每日指引', shortLabel: '每日', to: '/daily', icon: 'leaf' },
  { key: 'dashboard', label: '我的空间', shortLabel: '我的', to: '/me', icon: 'user' },
]

function Icon({ name }: { name: string }) {
  return (
    <svg className="icon" aria-hidden="true">
      <use href={`/assets/icons.svg#${name}`} />
    </svg>
  )
}

function isCurrentRoute(key: RouteKey, pathname: string) {
  if (key === 'home') return pathname === '/'
  if (key === 'chart') return pathname.startsWith('/chart/') && !pathname.includes('/report') && !pathname.includes('/chat') && !pathname.includes('/fortune') && pathname !== '/chart/new'
  if (key === 'report') return pathname.startsWith('/chart/') && pathname.includes('/report')
  // 大运流年与「命盘」「报告」同级互斥：chart 分支已排除 /fortune，这里认领自己的路由
  if (key === 'fortune') return pathname.startsWith('/chart/') && pathname.includes('/fortune')
  if (key === 'daily') return pathname === '/daily'
  if (key === 'learn') return pathname === '/learn' || pathname.startsWith('/learn/')
  if (key === 'create') return pathname === '/chart/new'
  if (key === 'ai') return pathname.startsWith('/chart/') && pathname.includes('/chat')
  if (key === 'compat') return pathname === '/compat'
  if (key === 'dashboard') return pathname === '/me'
  return false
}

function routeLabel(item: RouteItem, isGuest: boolean, short = false) {
  if (!short && item.key === 'chart') return isGuest ? '命盘' : '我的命盘'
  if (!short && item.key === 'report') return isGuest ? '报告' : '我的报告'
  return short ? item.shortLabel : item.label
}

function linkClassName(item: RouteItem, pathname: string, suffix = '') {
  return `${suffix}${isCurrentRoute(item.key, pathname) ? ' is-current' : ''}`
}

export function UserLayout() {
  const location = useLocation()
  const [drawerOpen, setDrawerOpen] = useState(false)
  // 公告条持久化：key 带版本，避免不同公告互相干扰；存在 dismiss 标记则不展示
  const [noticeOpen, setNoticeOpen] = useState(() => {
    try {
      return localStorage.getItem('notice-v1.4.2-dismissed') !== 'true'
    } catch {
      return true
    }
  })
  const isGuest = location.pathname === '/login'

  const currentRoute = [...primaryItems, ...drawerItems].find((item) => isCurrentRoute(item.key, location.pathname))
  const currentLabel = currentRoute ? routeLabel(currentRoute, isGuest) : isGuest ? '登录' : '全部导航'

  useEffect(() => {
    setDrawerOpen(false)
  }, [location.pathname])

  useEffect(() => {
    document.body.classList.toggle('is-member', !isGuest)
    document.body.classList.toggle('is-guest', isGuest)
    document.body.classList.toggle('has-global-mobile-bottom', !isGuest)

    return () => {
      document.body.classList.remove('is-member', 'is-guest', 'has-global-mobile-bottom')
    }
  }, [isGuest])

  useEffect(() => {
    document.body.classList.toggle('global-nav-open', drawerOpen)
    return () => document.body.classList.remove('global-nav-open')
  }, [drawerOpen])

  // 抽屉焦点陷阱 + Esc 关闭（§8）：useOverlay 统一接管
  const { containerRef: drawerRef, overlayProps: drawerOverlayProps } = useOverlay({
    open: drawerOpen,
    onClose: () => setDrawerOpen(false),
  })

  return (
    <div className="min-h-screen">
      {/* 键盘用户 Tab 的第一站：跳过导航直达主内容（§8） */}
      <a className="skip-link" href="#main">跳到主要内容</a>

      {noticeOpen && (
        <div className="site-notice" role="region" aria-label="产品公告">
          <div className="desktop-shell site-notice-inner">
            <Icon name="bell" />
            <p>
              {/* 公告讲的是 v1.4.2 新功能，落点对齐到主打的大运流年时间轴页，不再指向学习中心 */}
              <Link className="site-notice-link" to="/chart/demo/fortune">
                v1.4.2 已上线：新增大运流年时间轴与关系合盘
                <Icon name="arrow" />
              </Link>
            </p>
            <button className="site-notice-close" type="button" aria-label="关闭公告" onClick={() => {
              try {
                localStorage.setItem('notice-v1.4.2-dismissed', 'true')
              } catch {
                // 忽略写入失败
              }
              setNoticeOpen(false)
            }}>
              <Icon name="close" />
            </button>
          </div>
        </div>
      )}

      <div data-site-header>
        <header className="site-header global-site-header" data-global-header data-auth-state={isGuest ? 'guest' : 'authenticated'}>
          <div className="desktop-shell global-header-desktop">
            <Link className="global-brand" to="/" aria-label="知命 Clarity 首页">
              <img src="/assets/logo.svg" alt="" />
              <span className="global-brand-cn">知命</span>
              <span className="global-brand-en">Clarity</span>
            </Link>

            <nav className="global-primary-nav" aria-label="主要导航">
              {primaryItems.map((item) => (
                <Link
                  className={linkClassName(item, location.pathname, 'global-nav-link')}
                  key={item.key}
                  to={item.to}
                  aria-current={isCurrentRoute(item.key, location.pathname) ? 'page' : undefined}
                >
                  {routeLabel(item, isGuest)}
                </Link>
              ))}
            </nav>

            <div className="global-header-actions">
              <LanguageSwitcher />
              {isGuest ? (
                <Link className="global-header-action is-primary" to="/login" aria-current="page">
                  立即登录
                </Link>
              ) : (
                <Link className="global-header-action is-primary" to="/chart/new">
                  创建命盘
                </Link>
              )}
              {!isGuest && (
                <Link className={linkClassName({ key: 'dashboard', label: '我的空间', shortLabel: '我的', to: '/me', icon: 'user' }, location.pathname, 'global-header-account')} to="/me" aria-label="林遥 · 我的空间">
                  <span className="global-account-avatar" aria-hidden="true">林</span>
                  <span className="global-account-name">林遥</span>
                </Link>
              )}
            </div>
          </div>

          <div className="global-header-mobile">
            <Link className="global-mobile-brand" to="/" aria-label="知命 Clarity 首页">
              <img src="/assets/logo.svg" alt="" />
              <span>知命</span>
            </Link>
            <span className="global-mobile-current">{currentLabel}</span>
            <button
              className="global-menu-button"
              type="button"
              aria-label={drawerOpen ? '关闭主要导航' : '打开主要导航'}
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen((open) => !open)}
            >
              <Icon name={drawerOpen ? 'close' : 'menu'} />
            </button>
          </div>

          {/* 移动抽屉：常驻 DOM + data-state 驱动过渡（visibility/translateX 见 components.css），
              aria-hidden 同步开合，保证关闭时读屏与 Tab 不可达 */}
          <div className="global-mobile-layer" data-state={drawerOpen ? 'open' : 'closed'}>
            <button className="global-nav-scrim" type="button" aria-label="关闭主要导航" {...drawerOverlayProps} />
            <nav className="global-nav-drawer" ref={drawerRef} aria-label="移动端主要导航" tabIndex={-1} aria-hidden={!drawerOpen}>
              <div className="global-drawer-head">
                <div>
                  <strong>全部导航</strong>
                  <span>{isGuest ? '未登录' : '年度会员 · 本地演示账户'}</span>
                </div>
                <button className="global-drawer-close" type="button" aria-label="关闭主要导航" onClick={() => setDrawerOpen(false)}>
                  <Icon name="close" />
                </button>
              </div>
              <div className="global-drawer-links">
                {drawerItems.map((item) => (
                  <Link
                    className={linkClassName(item, location.pathname, 'global-drawer-link')}
                    key={item.key}
                    to={item.to}
                    aria-current={isCurrentRoute(item.key, location.pathname) ? 'page' : undefined}
                    onClick={() => setDrawerOpen(false)}
                  >
                    <Icon name={item.icon} />
                    <span>{routeLabel(item, isGuest)}</span>
                  </Link>
                ))}
              </div>
            </nav>
          </div>
        </header>
      </div>

      {/* 主内容锚点：skip-link 的落点；用 div 包裹（子页面多自带 <main>，避免 main 嵌套） */}
      <div id="main">
        <Outlet />
      </div>

      <footer className="site-footer">
        <div className="desktop-shell site-footer-inner">
          <div className="site-footer-main">
            <div className="site-footer-lead">
              <p className="site-footer-brand">知命 Clarity · 理性理解传统，清晰面对选择</p>
              <p className="site-footer-privacy"><Icon name="cloud-off" /><span>排盘在你的浏览器本地完成，出生信息不上传服务器</span></p>
            </div>
            <nav className="site-footer-links" aria-label="页脚导航">
              <Link to="/learn">分析方法</Link>
              <Link to="/learn">帮助中心</Link>
              <a href="mailto:support@example.com">联系我们</a>
              <button
                type="button"
                className="inline-flex items-center text-ink-secondary underline underline-offset-4 transition-colors hover:text-green focus-visible:text-green cursor-pointer"
                onClick={() => toast.info('文档即将上线')}
              >
                隐私政策
              </button>
              <button
                type="button"
                className="inline-flex items-center text-ink-secondary underline underline-offset-4 transition-colors hover:text-green focus-visible:text-green cursor-pointer"
                onClick={() => toast.info('文档即将上线')}
              >
                服务条款
              </button>
              <button
                type="button"
                className="inline-flex items-center text-ink-secondary underline underline-offset-4 transition-colors hover:text-green focus-visible:text-green cursor-pointer"
                onClick={() => toast.info('文档即将上线')}
              >
                更新日志
              </button>
            </nav>
          </div>
          <div className="site-footer-fine">
            <p>© 2026 知命 Clarity</p>
            <p>所有命理内容仅供娱乐参考，不构成医疗、投资、法律或婚恋决策建议。</p>
          </div>
        </div>
      </footer>

      {!isGuest && (
        <nav className="global-mobile-bottom" aria-label="移动端快捷导航">
          {bottomItems.map((item) => (
            <Link
              className={linkClassName(item, location.pathname, 'global-bottom-link')}
              key={item.key}
              to={item.to}
              aria-current={isCurrentRoute(item.key, location.pathname) ? 'page' : undefined}
            >
              <Icon name={item.icon} />
              <span>{routeLabel(item, isGuest, true)}</span>
            </Link>
          ))}
        </nav>
      )}

      <ToastHost />
    </div>
  )
}
