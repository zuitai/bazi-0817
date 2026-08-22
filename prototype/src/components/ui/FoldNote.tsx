// ============================================================
// 文件作用：可折叠说明块公共组件——默认折叠的一行标题 + 展开后的说明正文，
//           用于收纳 40 字以上的边界/口径/帮助文字（信息减负律一、律三落地件）
// 使用方：  G2-G6 各批次页面（分析边界、史料口径、帮助说明等常驻长文收纳入口）
// 对外暴露：<FoldNote>
// 说明：    默认折叠、标题可自定义（如「分析边界」）；正文为 children 插槽，
//           支持段落/列表任意结构；按钮带 aria-expanded / aria-controls；
//           样式走 components.css 的 .fold-note 系列（令牌取值，零裸 hex）。
// ============================================================

import { useId, useState, type ReactNode } from 'react'
import { Icon } from './Icon'

/** FoldNote 属性 */
interface FoldNoteProps {
  /** 折叠态标题（常驻可见的一行）；默认「说明」，边界类内容传「分析边界」 */
  title?: string
  /** 说明正文：展开后显示，可为段落、列表等任意结构 */
  children: ReactNode
  /** 是否默认展开；缺省折叠（律一：边界/口径块默认收起） */
  defaultOpen?: boolean
  /** 追加到容器根节点的类名（页面布局用） */
  className?: string
}

/**
 * 可折叠说明块：折叠时只占标题一行，展开后渲染 children。
 * 无副作用；受控点仅有开合一个布尔态。
 */
export function FoldNote({ title = '说明', children, defaultOpen = false, className = '' }: FoldNoteProps) {
  const [open, setOpen] = useState(defaultOpen)
  // aria-controls 需要稳定 id：useId 保证多实例同页共存不撞车
  const bodyId = useId()
  return (
    <div className={`fold-note ${className}`.trim()}>
      <button
        className="fold-note-toggle"
        type="button"
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="fold-note-title">{title}</span>
        <Icon name={open ? 'chevron-up' : 'chevron-down'} size={12} />
      </button>
      {open && (
        <div className="fold-note-body" id={bodyId}>
          {children}
        </div>
      )}
    </div>
  )
}
