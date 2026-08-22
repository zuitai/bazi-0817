// ============================================================
// 文件作用：管理端全局布局（左侧功能导航 + 顶部管理员身份 + 主体 + Toast）
// 使用方：  所有管理端页面（/admin/*）
// 对外暴露：<AdminLayout>
// 纪律：    界面固定中文，标签/按钮/状态/筛选一律中文，不出现英文标签；
//           图标一律线性 SVG（stroke=currentColor / 1.5px / 16px，零 emoji），
//           集中定义在 components/ui/AdminIcons.tsx；
//           视觉上有意复用用户端 brand-logo / paper-card 等 token 类（UI 规范 §7 允许简洁表格风，
//           此处保留纸墨基调但不用东方装饰元素——属有意取舍，非遗漏）；
//           「退出登录」toast 反馈后跳回管理端登录页
// ============================================================

import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { ToastHost, toast } from '../components/ui/Toast'
import {
  AdminSealLogo,
  DashboardIcon,
  UsersIcon,
  ChartsIcon,
  ConversationsIcon,
  OrdersIcon,
  AiCostIcon,
  ConfigIcon,
  ContentIcon,
  RiskIcon,
  LogsIcon,
} from '../components/ui/AdminIcons'
import type { AdminIconComponent } from '../components/ui/AdminIcons'

// 导航项：模块数 11（登录 + 10 项侧栏），与需求总览 §4 一致；icon 为内联 SVG 组件引用
const adminNavItems: { to: string; label: string; end?: boolean; icon: AdminIconComponent }[] = [
  { to: '/admin', label: '数据看板', end: true, icon: DashboardIcon },
  { to: '/admin/users', label: '用户管理', icon: UsersIcon },
  { to: '/admin/charts', label: '排盘管理', icon: ChartsIcon },
  { to: '/admin/conversations', label: '对话管理', icon: ConversationsIcon },
  { to: '/admin/orders', label: '订单与退款', icon: OrdersIcon },
  { to: '/admin/ai-cost', label: 'AI 用量与费用', icon: AiCostIcon },
  { to: '/admin/config', label: '配置管理', icon: ConfigIcon },
  { to: '/admin/content', label: '内容管理', icon: ContentIcon },
  { to: '/admin/risk', label: '风控', icon: RiskIcon },
  { to: '/admin/logs', label: '日志查看', icon: LogsIcon },
]

export function AdminLayout() {
  const navigate = useNavigate()

  /** 退出登录：toast 反馈后跳回管理端登录页（原型无真实会话，仅示意流转） */
  function handleLogout() {
    toast.info('已退出登录（原型占位）')
    navigate('/admin/login')
  }

  return (
    <div className="min-h-screen flex bg-paper text-ink font-reading admin-shell">
      {/* 左侧导航 */}
      <aside className="w-60 bg-paper-soft border-r border-line flex-shrink-0 flex flex-col">
        <div className="px-4 py-4 border-b border-line">
          <Link to="/admin" className="brand-logo gap-2">
            {/* 印章式标识：墨绿印面 + 米白「管」字（SVG 见 AdminIcons.tsx） */}
            <AdminSealLogo className="w-8 h-8 rounded-md" />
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
              {/* 线性图标：currentColor 随文字色，激活态自动转绿 */}
              <it.icon className="w-4 h-4 shrink-0" />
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
