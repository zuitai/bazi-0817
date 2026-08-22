// ============================================================
// 文件作用：通用按钮组件（主/次/金色/危险/锁定/幽灵 六种 variant；支持 loading 态）
// 使用方：  所有页面
// 对外暴露：<Button>
// 纪律：    主按钮 = 绿色渐变（与旧项目一致）；锁定 = 灰描边；危险 = 红色；金色按钮仅作描边按钮使用；
//           loading=true 时 aria-busy + 禁用 + 前置 spinner（§6 状态反馈）；lg 满足触控最小 44px（§1.1.7）
// ============================================================

import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { LockIcon } from './LockIcon'

type Variant = 'primary' | 'secondary' | 'gold' | 'danger' | 'locked' | 'ghost'
type Size = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  icon?: ReactNode
  fullWidth?: boolean
  /** 加载中：aria-busy + 禁用 + 前置 spinner（保留 children 文字） */
  loading?: boolean
}

// 六种 variant 的视觉与文案纪律：主 = 绿色渐变 + 自带阴影；次 = 描边 + 浅绿 hover；金 = 金色描边；危险 = 红底白字；锁 = 灰描边 + 锁语义；幽灵 = 无背景
// 全部 variant 都带 .btn 基类（min-height/padding/圆角/过渡在基类上），
// 否则 primary/danger/locked 会渲染成无边框裸按钮（components.css 只定义了 .btn 的布局骨架）
const variantClasses: Record<Variant, string> = {
  primary: 'btn btn-primary',
  secondary: 'btn',
  gold: 'btn btn-gold',
  danger: 'btn btn-danger',
  locked: 'btn btn-locked',
  ghost: 'btn btn-ghost',
}

const sizeClasses: Record<Size, string> = {
  sm: 'btn-small',
  md: '',
  lg: 'px-6 py-3 text-base min-h-[44px]', // min-h 满足触控硬约束 §1.1.7 --tap-min
}

export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  fullWidth = false,
  loading = false,
  className = '',
  children,
  ...rest
}: ButtonProps) {
  const widthClass = fullWidth ? 'w-full' : ''
  return (
    <button
      className={`${variantClasses[variant]} ${sizeClasses[size]} ${widthClass} ${className}`}
      aria-busy={loading || undefined}
      disabled={loading || (rest.disabled ?? false)}
      {...rest}
    >
      {variant === 'locked' && <LockIcon size={14} />}
      {loading && (
        <svg
          className="inline-block animate-spin"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.4 0 0 5.4 0 12h4z" />
        </svg>
      )}
      {icon}
      {children}
    </button>
  )
}
