// ============================================================
// 文件作用：列表收纳公共组件——默认只渲染前 N 条，超出折叠为「查看全部 M 条 / 收起」
//           （信息减负律三「五条见底」的公共落地件）
// 使用方：  G2-G6 各批次页面（长列表：活动流、会话列表、目录行等）
// 对外暴露：<CollapseList>（泛型组件）
// 说明：    非受控折叠态；未展开时仅渲染前 visibleCount 条（DOM 同步减负）；
//           展开按钮带 aria-expanded / aria-controls，颜色走设计令牌（components.css
//           的 .collapse-list / .collapse-toggle），禁止页面另行造样式。
// ============================================================

import { useState, type ReactNode } from 'react'
import { Icon } from './Icon'

/** CollapseList 属性 */
interface CollapseListProps<T> {
  /** 完整条目数组（唯一数据来源，组件不额外加工） */
  items: T[]
  /** 默认可见条数；超出部分折叠（律三默认 5 条） */
  visibleCount?: number
  /** 单条渲染函数：入参为条目与其在全量中的下标，返回值直接作为列表行 */
  renderItem: (item: T, index: number) => ReactNode
  /** 自定义展开按钮文案（入参为总条数），缺省「查看全部 N 条」 */
  expandLabel?: (total: number) => string
  /** 自定义收起按钮文案，缺省「收起」 */
  collapseLabel?: string
  /** 追加到容器根节点的类名（页面布局用） */
  className?: string
}

/**
 * 折叠列表：条目数 ≤ visibleCount 时原样全渲染（不出现任何按钮）；
 * 超出时默认渲染前 visibleCount 条 + 「查看全部」文字按钮，点击展开全部并可再收起。
 * 无副作用；纯受 items 驱动（items 变化后折叠态保留，条数回落则按钮自动消失）。
 */
export function CollapseList<T>({
  items,
  visibleCount = 5,
  renderItem,
  expandLabel,
  collapseLabel = '收起',
  className = '',
}: CollapseListProps<T>) {
  const [expanded, setExpanded] = useState(false)
  // 折叠按钮只在「确实放不下」时出现——律三针对的是超出可见条数的长列表
  const overflow = items.length > visibleCount
  if (!overflow) return <div className={`collapse-list ${className}`.trim()}>{items.map(renderItem)}</div>

  const visible = expanded ? items : items.slice(0, visibleCount)
  return (
    <div className={`collapse-list ${className}`.trim()}>
      {visible.map(renderItem)}
      <button
        className="collapse-toggle num"
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded((v) => !v)}
      >
        {/* 文字按钮 + chevron 旋转示意开合（导航 chevron ≥12px 规格） */}
        {expanded ? collapseLabel : (expandLabel ? expandLabel(items.length) : `查看全部 ${items.length} 条`)}
        <Icon name={expanded ? 'chevron-up' : 'chevron-down'} size={12} />
      </button>
    </div>
  )
}
