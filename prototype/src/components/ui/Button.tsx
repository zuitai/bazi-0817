// ============================================================
// 文件作用：通用按钮组件（主/次/金色/危险/锁定/幽灵 六种 variant）
// 使用方：  所有页面
// 对外暴露：<Button>
// 纪律：    主按钮 = 绿色渐变（与旧项目一致）；锁定 = 灰描边；危险 = 红色；金色按钮仅作描边按钮使用
// ============================================================

import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'gold' | 'danger' | 'locked' | 'ghost'
type Size = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  icon?: ReactNode
  fullWidth?: boolean
}

// 六种 variant 的视觉与文案纪律：主 = 绿色渐变 + 自带阴影；次 = 描边 + 浅绿 hover；金 = 金色描边；危险 = 红；锁 = 灰；幽灵 = 无背景
const variantClasses: Record<Variant, string> = {
  primary: 'btn-primary',
  secondary: 'btn',
  gold: 'btn btn-gold',
  danger: 'btn-danger',
  locked: 'btn-locked',
  ghost: 'btn btn-ghost',
}

const sizeClasses: Record<Size, string> = {
  sm: 'btn-small',
  md: '',
  lg: 'px-6 py-3 text-base',
}

export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  fullWidth = false,
  className = '',
  children,
  ...rest
}: ButtonProps) {
  const widthClass = fullWidth ? 'w-full' : ''
  return (
    <button
      className={`${variantClasses[variant]} ${sizeClasses[size]} ${widthClass} ${className}`}
      {...rest}
    >
      {variant === 'locked' && <span aria-hidden>🔒</span>}
      {icon}
      {children}
    </button>
  )
}
