// ============================================================
// 文件作用：路由表（24 个路由全列：13 个用户端 + 11 个管理端）
// 使用方：  src/main.tsx 通过 RouterProvider 注入
// 对外暴露：router（createBrowserRouter 实例）
// ============================================================

import { createBrowserRouter } from 'react-router-dom'
import { UserLayout } from './layouts/UserLayout'
import { AdminLayout } from './layouts/AdminLayout'

import { Home } from './pages/Home'
import { Login } from './pages/Login'
import { ChartNew } from './pages/chart/ChartNew'
import { ChartDetail } from './pages/chart/ChartDetail'
import { ChartReport } from './pages/chart/ChartReport'
import { ChartChat } from './pages/chart/ChartChat'
import { ChartFortune } from './pages/chart/ChartFortune'
import { Compat } from './pages/Compat'
import { Calendar } from './pages/Calendar'
import { Daily } from './pages/Daily'
import { Me } from './pages/Me'
import { Pricing } from './pages/pricing/Pricing'
import { Orders } from './pages/me/Orders'
import { Settings } from './pages/me/Settings'
import { LearnList } from './pages/learn/LearnList'
import { LearnDetail } from './pages/learn/LearnDetail'
import { CelebrityList } from './pages/celebrity/CelebrityList'
import { CelebrityDetail } from './pages/celebrity/CelebrityDetail'

import { AdminLogin } from './pages/admin/AdminLogin'
import { AdminDashboard } from './pages/admin/AdminDashboard'
import { AdminUsers } from './pages/admin/AdminUsers'
import { AdminCharts } from './pages/admin/AdminCharts'
import { AdminConversations } from './pages/admin/AdminConversations'
import { AdminOrders } from './pages/admin/AdminOrders'
import { AdminAiCost } from './pages/admin/AdminAiCost'
import { AdminConfig } from './pages/admin/AdminConfig'
import { AdminContent } from './pages/admin/AdminContent'
import { AdminRisk } from './pages/admin/AdminRisk'
import { AdminLogs } from './pages/admin/AdminLogs'

export const router = createBrowserRouter(
  [
    {
      path: '/',
      element: <UserLayout />,
      children: [
        { index: true, element: <Home /> },
        { path: 'login', element: <Login /> },
        { path: 'chart/new', element: <ChartNew /> },
        { path: 'chart/:id', element: <ChartDetail /> },
        { path: 'chart/:id/report', element: <ChartReport /> },
        { path: 'chart/:id/chat', element: <ChartChat /> },
        { path: 'chart/:id/fortune', element: <ChartFortune /> },
        { path: 'compat', element: <Compat /> },
        { path: 'calendar', element: <Calendar /> },
        { path: 'daily', element: <Daily /> },
        { path: 'me', element: <Me /> },
        { path: 'pricing', element: <Pricing /> },
        { path: 'me/orders', element: <Orders /> },
        { path: 'me/settings', element: <Settings /> },
        { path: 'learn', element: <LearnList /> },
        { path: 'learn/:slug', element: <LearnDetail /> },
        { path: 'celebrity', element: <CelebrityList /> },
        { path: 'celebrity/:slug', element: <CelebrityDetail /> },
      ],
    },
    {
      path: '/admin/login',
      element: <AdminLogin />,
    },
    {
      path: '/admin',
      element: <AdminLayout />,
      children: [
        { index: true, element: <AdminDashboard /> },
        { path: 'users', element: <AdminUsers /> },
        { path: 'charts', element: <AdminCharts /> },
        { path: 'conversations', element: <AdminConversations /> },
        { path: 'orders', element: <AdminOrders /> },
        { path: 'ai-cost', element: <AdminAiCost /> },
        { path: 'config', element: <AdminConfig /> },
        { path: 'content', element: <AdminContent /> },
        { path: 'risk', element: <AdminRisk /> },
        { path: 'logs', element: <AdminLogs /> },
      ],
    },
  ],
)
