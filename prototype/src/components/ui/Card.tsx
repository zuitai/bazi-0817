// ============================================================
// 文件作用：通用卡片容器（paper-card 工具类：纸面 + 赭金细边 + 顶边高光 + 双层投影）
// 使用方：  所有页面
// 对外暴露：<Card> / <CardHeader> / <CardBody> / <CardFooter>
// 纪律：    默认 paper-card；带 hover-lift 效果走 paper-card-hover；可选 bordered 加金色描边
// 内边距对齐 token（§1.1.7 --card-pad 语义）：sm=16px(p-3) / md=24px(p-6) / lg=32px(p-8)
// ============================================================

import type { HTMLAttributes, ReactNode } from 'react'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  bordered?: boolean       // 金色描边（强调卡）
  elevated?: boolean       // 浮层阴影（modal/drawer）
  hoverLift?: boolean      // hover 抬起效果
  padding?: 'sm' | 'md' | 'lg' | 'none'
  children: ReactNode
}

const paddingMap = {
  none: '',
  sm: 'p-3', // 16px —— --card-pad-sm
  md: 'p-6', // 24px —— --card-pad
  lg: 'p-8', // 32px —— --card-pad-lg
}

export function Card({
  bordered = false,
  elevated = false,
  hoverLift = false,
  padding = 'md',
  className = '',
  children,
  ...rest
}: CardProps) {
  // elevated 用于弹窗/抽屉；paper-card 用默认 + sheen；hover-lift 用 paper-card-hover
  const base = elevated
    ? 'bg-paper-soft rounded-md shadow-overlay border border-line-soft'
    : hoverLift
    ? 'paper-card paper-card-hover'
    : 'paper-card'
  const border = bordered && !elevated ? 'border-gold-line' : ''
  return (
    <div className={`${base} ${border ? `border ${border}` : ''} ${paddingMap[padding]} ${className}`} {...rest}>
      {children}
    </div>
  )
}

export function CardHeader({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mb-3 ${className}`}>{children}</div>
}

export function CardBody({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={className}>{children}</div>
}

export function CardFooter({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mt-3 pt-3 border-t border-line-soft ${className}`}>{children}</div>
}
