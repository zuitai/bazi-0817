// ============================================================
// 文件作用：管理端全局布局（左侧功能导航 + 顶部管理员身份 + 主体 + Toast）
// 使用方：  所有管理端页面（/admin/*）
// 对外暴露：<AdminLayout>
// 纪律：    界面固定中文，标签/按钮/状态/筛选一律中文，不出现英文标签；
//           视觉上有意复用用户端 brand-logo / paper-card 等 token 类（UI 规范 §7 允许简洁表格风，
//           此处保留纸墨基调但不用东方装饰元素——属有意取舍，非遗漏）；
//           「退出登录」toast 反馈后跳回管理端登录页
// ============================================================

import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { ToastHost, toast } from '../components/ui/Toast'

// 导航项：模块数 11（登录 + 10 项侧栏），与需求总览 §4 一致
const adminNavItems = [
  { to: '/admin', label: '数据看板', end: true, icon: '📊' },
  { to: '/admin/users', label: '用户管理', icon: '👥' },
  { to: '/admin/charts', label: '排盘管理', icon: '☯' },
  { to: '/admin/conversations', label: '对话管理', icon: '💬' },
  { to: '/admin/orders', label: '订单与退款', icon: '🧾' },
  { to: '/admin/ai-cost', label: 'AI 用量与费用', icon: '💰' },
  { to: '/admin/config', label: '配置管理', icon: '⚙' },
  { to: '/admin/content', label: '内容管理', icon: '📚' },
  { to: '/admin/risk', label: '风控', icon: '⚠' },
  { to: '/admin/logs', label: '日志查看', icon: '📜' },
]

export function AdminLayout() {
  const navigate = useNavigate()

  /** 退出登录：toast 反馈后跳回管理端登录页（原型无真实会话，仅示意流转） */
  function handleLogout() {
    toast.info('已退出登录（原型占位）')
    navigate('/admin/login')
  }

  return (
    <div className="min-h-screen flex bg-paper text-ink font-reading">
      {/* 左侧导航 */}
      <aside className="w-60 bg-paper-soft border-r border-line flex-shrink-0 flex flex-col">
        <div className="px-4 py-4 border-b border-line">
          <Link to="/admin" className="brand-logo gap-2">
            <span className="w-8 h-8 rounded-md bg-green-deep text-paper-on-dark flex items-center justify-center text-sm font-ui font-bold">管</span>
            <span className="brand-cn" style={{ fontSize: 22 }}>管理后台</span>
          </Link>
        </div>
        <nav className="flex-1 p-2 overflow-auto">
          {adminNavItems.map((it) => (
            <NavLink
              key={it.to}
              to={it.to}
              end={it.end}
              className={({ isActive }) =>
                `nav-link block px-3 py-2 mb-0.5 rounded-md text-sm flex items-center gap-2 ${isActive ? 'is-current bg-green-soft border-l-[3px] border-green pl-[calc(0.75rem-3px)]' : 'hover:bg-paper-sunk'}`
              }
            >
              <span className="text-base">{it.icon}</span>
              <span>{it.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="px-4 py-3 border-t border-line text-xs text-ink-muted font-ui">
          <p className="serif-title text-base font-bold text-ink mb-1">内部工具</p>
          <p>仅限授权管理员使用，所有操作记录审计日志。</p>
        </div>
      </aside>

      {/* 右侧 */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* 顶部管理员身份条 */}
        <header className="bg-paper-soft border-b border-line px-6 py-3 flex items-center justify-between">
          <h1 className="text-base text-ink font-ui font-medium">内部管理工具</h1>
          <div className="flex items-center gap-4 text-xs text-ink-secondary font-ui">
            <span>管理员：<span className="text-ink font-bold">owner@bazi.local</span></span>
            <Link to="/" className="hover:text-green transition-colors">返回站点</Link>
            <button className="hover:text-red transition-colors" onClick={handleLogout}>退出登录</button>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-auto">
          <Outlet />
        </main>
      </div>

      <ToastHost />
    </div>
  )
}
