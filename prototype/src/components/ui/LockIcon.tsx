// ============================================================
// 文件作用：锁定 / 会员标识小锁图标（SVG 描边款，墨绿色）—— 全站统一的 🔒 替代物
// 使用方：  锁定按钮、会员徽章、解锁引导等场景
// 对外暴露：<LockIcon size className>
// 说明：    内联 SVG（不依赖雪碧图，保证任何上下文可用），描边走 currentColor，
//           默认套 text-green（品牌墨绿）；调用处如需其他令牌色可再包一层颜色类。
// ============================================================

/** LockIcon 属性：size 像素尺寸（默认 16，符合规范 16–20px 线性图标档位） */
interface LockIconProps {
  size?: number
  className?: string
}

/** 渲染一枚细描边小锁；纯装饰图形，对读屏隐藏（语义由外层按钮/徽章文字承担） */
export function LockIcon({ size = 16, className }: LockIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {/* 锁体 + 锁梁 + 锁孔：与 icons.svg#lock 同一造型，保持全站一致 */}
      <rect x="5" y="10" width="14" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
    </svg>
  )
}
