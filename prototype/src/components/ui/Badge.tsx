// ============================================================
// 文件作用：徽标组件（状态/会员/趋势标签）—— 与旧项目 meta-state/meta-badge 对齐
// 使用方：  所有列表、卡片
// 对外暴露：<Badge>
// 纪律：    绿色 = 状态/趋势吉（meta-state）；金色 = 会员/数据徽章（meta-badge）；
//           红色 = 危险/趋势忌（meta-badge-danger）；灰 = 中性；
//           tone=warn 独立"警告金色" meta-badge-warn（与 gold 区分，gold = 会员/数据，warn = 警告提示）
// ============================================================

import type { ReactNode } from 'react'

type Tone =
  | 'neutral'        // 灰（中性信息）
  | 'gold'           // 金色徽章（会员/数据）
  | 'green'          // 绿色（成功/状态）
  | 'success'        // 绿色（同 green）
  | 'warn'           // 金色文字色（警告）
  | 'danger'         // 红色（错误/危险）
  | 'good-soft'      // 趋势吉（绿）
  | 'bad-soft'       // 趋势忌（红）
  | 'neutral-soft'   // 趋势平（灰）

interface BadgeProps {
  tone?: Tone
  children: ReactNode
  icon?: ReactNode
  className?: string
}

const toneClasses: Record<Tone, string> = {
  neutral: 'meta-badge-neutral',
  gold: 'meta-badge',
  green: 'meta-state',
  success: 'meta-state',
  warn: 'meta-badge-warn',
  danger: 'meta-badge-danger',
  'good-soft': 'meta-state',
  'bad-soft': 'meta-badge-danger',
  'neutral-soft': 'meta-badge-neutral',
}

export function Badge({ tone = 'neutral', children, icon, className = '' }: BadgeProps) {
  return (
    <span className={`${toneClasses[tone]} ${className}`}>
      {icon}
      {children}
    </span>
  )
}
