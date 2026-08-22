// ============================================================
// 文件作用：通用线性 SVG 图标组件 —— 引用 /assets/icons.svg 雪碧图里的 symbol
// 使用方：  用户端各页面（替换原彩色 emoji，统一为线性描边图标）
// 对外暴露：<Icon name size className>
// 说明：    图形风格继承 legacy components.css 的 svg.icon（stroke=currentColor、
//           1.7 描边、圆角端点），颜色由父级文字色（令牌类）驱动，禁止裸 hex；
//           可用 name 清单见 public/assets/icons.svg 的 symbol id。
// ============================================================

/** Icon 组件属性：name 为雪碧图 symbol id；size 可选（px 数）；className 追加样式 */
interface IconProps {
  name: string
  size?: number
  className?: string
}

/** 渲染一个引用雪碧图的线性图标；aria-hidden 由调用方按语义决定（装饰性一律传 true） */
export function Icon({ name, size, className }: IconProps) {
  return (
    <svg
      className={className ? `icon ${className}` : 'icon'}
      style={size ? { width: size, height: size } : undefined}
      aria-hidden="true"
    >
      <use href={`/assets/icons.svg#${name}`} />
    </svg>
  )
}
