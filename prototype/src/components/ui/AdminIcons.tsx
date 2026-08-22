// ============================================================
// 文件作用：管理端专用内联 SVG 图标集（印章式后台标识 + 侧边导航线性图标 + 告警三角）
// 使用方：  src/layouts/AdminLayout.tsx（logo 与侧边导航 10 项）、
//           src/pages/admin/AdminAiCost.tsx（费用超阈值告警条）
// 对外暴露：<AdminSealLogo> 印章式后台标识；Dashboard/Users/Charts/Conversations/
//           Orders/AiCost/Config/Content/Risk/Logs 十个导航图标组件；
//           <AlertTriangleIcon> 三角形叹号告警图标；AdminIconProps 图标 props 类型
// 设计纪律：全部线性描边（stroke=currentColor、1.5px、24 viewBox、圆角端点），
//           尺寸由使用处以 className 传入；颜色一律继承 currentColor 或 Tailwind
//           fill token 类（fill-green-deep / fill-paper-on-dark），禁止裸 hex；
//           零第三方依赖（不装图标库）
// ============================================================

import type { ComponentType } from 'react'

/** 图标组件统一 props：仅接收 className 控制尺寸与着色（默认 16px 见方） */
export type AdminIconProps = { className?: string }

/** 图标组件统一类型：供导航数组以组件引用方式持有 */
export type AdminIconComponent = ComponentType<AdminIconProps>

/** 线性描边公共属性：全管理端导航图标统一（currentColor 随文字色，激活态自动变绿） */
const strokeProps = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

/**
 * 管理后台印章式标识：墨绿方形印面 + 米白「管」字（替代原 emoji 方块 logo）
 * 颜色走 token 类：fill-green-deep（墨绿渐变深端）/ fill-paper-on-dark（深底米白前景，≈7.3:1）
 */
export function AdminSealLogo({ className = 'w-8 h-8' }: AdminIconProps) {
  return (
    <svg viewBox="0 0 32 32" className={className} role="img" aria-label="管理后台印章标识">
      {/* 印面：方形圆角，墨绿 */}
      <rect x="1" y="1" width="30" height="30" rx="7" className="fill-green-deep" />
      {/* 印文：米白「管」字，楷体栈呼应品牌（继承全局 font-display 变量不可靠，显式声明） */}
      <text
        x="16"
        y="16.5"
        textAnchor="middle"
        dominantBaseline="central"
        className="fill-paper-on-dark"
        style={{ fontFamily: '"STKaiti", "KaiTi", "Noto Serif SC", serif', fontWeight: 700, fontSize: '15px' }}
      >
        管
      </text>
    </svg>
  )
}

/** 数据看板：三根趋势柱（高度错落示意指标对比） */
export function DashboardIcon({ className = 'w-4 h-4' }: AdminIconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...strokeProps}>
      <path d="M5 20v-6" />
      <path d="M12 20V4" />
      <path d="M19 20v-9" />
    </svg>
  )
}

/** 用户管理：前后两个人形（主像 + 侧像） */
export function UsersIcon({ className = 'w-4 h-4' }: AdminIconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...strokeProps}>
      <circle cx="9" cy="7.5" r="3.5" />
      <path d="M3 20v-1.5A4.5 4.5 0 0 1 7.5 14h3a4.5 4.5 0 0 1 4.5 4.5V20" />
      <path d="M16 4.6a3.5 3.5 0 0 1 0 5.8" />
      <path d="M18.5 14.3a4.5 4.5 0 0 1 2.5 4V20" />
    </svg>
  )
}

/** 排盘管理：四方格（隐喻年月日时四柱盘面） */
export function ChartsIcon({ className = 'w-4 h-4' }: AdminIconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...strokeProps}>
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <path d="M12 4v16" />
      <path d="M4 12h16" />
    </svg>
  )
}

/** 对话管理：对话气泡（左下带尾角） */
export function ConversationsIcon({ className = 'w-4 h-4' }: AdminIconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...strokeProps}>
      <path d="M21 14.5a2 2 0 0 1-2 2H8l-4 4V5.5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2z" />
      <path d="M8.5 9h7" />
      <path d="M8.5 12.5h4.5" />
    </svg>
  )
}

/** 订单与退款：底部锯齿收据 + 金额行线 */
export function OrdersIcon({ className = 'w-4 h-4' }: AdminIconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...strokeProps}>
      <path d="M6 3h12v17.2l-2-1.2-2 1.2-2-1.2-2 1.2-2-1.2-2 1.2z" />
      <path d="M9.5 8.5h5" />
      <path d="M9.5 12h5" />
    </svg>
  )
}

/** AI 用量与费用：硬币内的类 ¥ 符号（斜肩 + 竖笔 + 横杠） */
export function AiCostIcon({ className = 'w-4 h-4' }: AdminIconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...strokeProps}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m9 7.8 3 3.4 3-3.4" />
      <path d="M12 11.2V16" />
      <path d="M9.8 13.2h4.4" />
    </svg>
  )
}

/** 配置管理：三条调节滑杆（轨道 + 错位滑块），配置项的通用线性表达 */
export function ConfigIcon({ className = 'w-4 h-4' }: AdminIconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...strokeProps}>
      <path d="M4 7h8.5" />
      <circle cx="15" cy="7" r="2" />
      <path d="M17.5 7H20" />
      <path d="M4 12h1.5" />
      <circle cx="8" cy="12" r="2" />
      <path d="M10.5 12H20" />
      <path d="M4 17h9.5" />
      <circle cx="16" cy="17" r="2" />
      <path d="M18.5 17H20" />
    </svg>
  )
}

/** 内容管理：摊开的书本（中缝 + 左右页面） */
export function ContentIcon({ className = 'w-4 h-4' }: AdminIconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...strokeProps}>
      <path d="M12 6.5C10.4 5.2 8.2 4.5 5.8 4.5H4V19h1.8c2.4 0 4.6.7 6.2 2 1.6-1.3 3.8-2 6.2-2H20V4.5h-1.8c-2.4 0-4.6.7-6.2 2z" />
      <path d="M12 6.5V21" />
    </svg>
  )
}

/** 风控：盾牌 + 内部对勾（拦截与防护语义；告警语境另用 AlertTriangleIcon） */
export function RiskIcon({ className = 'w-4 h-4' }: AdminIconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...strokeProps}>
      <path d="M12 3l7 2.8v5.4c0 4.3-2.9 7.4-7 8.8-4.1-1.4-7-4.5-7-8.8V5.8z" />
      <path d="m9 11.6 2.1 2.1 3.9-4.2" />
    </svg>
  )
}

/** 日志查看：右上折角的文档页 + 记录行线 */
export function LogsIcon({ className = 'w-4 h-4' }: AdminIconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...strokeProps}>
      <path d="M6 3h8.5L19 7.5V21H6z" />
      <path d="M14.5 3v4.5H19" />
      <path d="M9.5 12h5" />
      <path d="M9.5 16h5" />
    </svg>
  )
}

/** 三角形叹号告警图标：仅用于告警语境，红色由使用处以 text-red token 类指定 */
export function AlertTriangleIcon({ className = 'w-4 h-4' }: AdminIconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...strokeProps}>
      <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
      <path d="M12 9v4.5" />
      <path d="M12 17h.01" />
    </svg>
  )
}
