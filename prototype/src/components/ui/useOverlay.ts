// ============================================================
// 文件作用：弹层（弹窗/下拉/抽屉）共用的交互三件套 hook —— Esc 关闭 + 焦点陷阱 + 外部点击关闭
// 使用方：  ConfirmModal、UnlockGuideModal、LanguageSwitcher、UserLayout 移动抽屉
// 对外暴露：useOverlay(options)，返回 { containerRef, overlayProps }
// 纪律：    open 时才挂监听；仅在「打开 → 关闭」的转变时把焦点还给触发元素（§8，
//           初次挂载 open=false 不抢焦点）；closeOnOutsidePointer=true 时挂 document 级
//           pointerdown 监听——无需遮罩层也能外点关闭（语言下拉这类无遮罩浮层用）；
//           onClose 经 ref 收敛：调用方传内联函数不会导致 effect 反复摘挂监听
// ============================================================

import { useEffect, useRef } from 'react'

export interface UseOverlayOptions {
  open: boolean
  onClose: () => void
  /** 是否启用焦点陷阱（默认 true） */
  trapFocus?: boolean
  /** 是否启用「遮罩点击」关闭——需要把 overlayProps 绑到遮罩节点（默认 true） */
  closeOnOutsideClick?: boolean
  /** 是否启用 document 级外点关闭——无需遮罩节点，适合下拉框（默认 false） */
  closeOnOutsidePointer?: boolean
  /** 是否启用 Esc 关闭（默认 true） */
  closeOnEsc?: boolean
}

export function useOverlay<T extends HTMLElement = HTMLDivElement>(options: UseOverlayOptions): {
  /** 绑到容器根节点的 ref */
  containerRef: React.RefObject<T>
  /** 绑到遮罩节点的 props（onClick + tabIndex）；无遮罩的浮层可不使用 */
  overlayProps: { onClick: (e: React.MouseEvent) => void; 'aria-hidden': boolean; tabIndex: -1 }
} {
  const {
    open,
    trapFocus = true,
    closeOnOutsideClick = true,
    closeOnOutsidePointer = false,
    closeOnEsc = true,
  } = options
  const containerRef = useRef<T>(null)

  // onClose 用 ref 收敛（latest-ref 模式）：effect 只依赖布尔开关，
  // 调用方传内联箭头函数也不会造成监听器反复卸载/重挂
  const onCloseRef = useRef(options.onClose)
  useEffect(() => {
    onCloseRef.current = options.onClose
  })

  // 记录打开前的触发元素，关闭时还原焦点
  const triggerRef = useRef<HTMLElement | null>(null)

  // Esc 关闭：仅在 open 时监听，卸载时清理
  useEffect(() => {
    if (!open || !closeOnEsc) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseRef.current()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, closeOnEsc])

  // 焦点陷阱：打开时记录触发元素并把焦点移入容器，循环 Tab；
  // cleanup 在「open→false」或卸载时执行，此时才把焦点还原给触发元素——
  // 这样初次挂载（open=false）不会无条件抢焦点
  useEffect(() => {
    if (!open || !trapFocus) return
    if (document.activeElement instanceof HTMLElement) triggerRef.current = document.activeElement

    const container = containerRef.current
    if (!container) return

    const focusableSel = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    const moveFocus = (back = false) => {
      const nodes = Array.from(container.querySelectorAll<HTMLElement>(focusableSel))
      if (nodes.length === 0) return
      if (back) {
        const first = nodes[0]
        // Shift+Tab 从开头回环到末尾
        if (container.contains(document.activeElement) && document.activeElement !== first) return
        nodes[nodes.length - 1].focus()
      } else {
        const last = nodes[nodes.length - 1]
        // Tab 从末尾回环到开头
        if (container.contains(document.activeElement) && document.activeElement !== last) return
        nodes[0].focus()
      }
    }

    // 初始把焦点移到容器内第一个可聚焦元素
    const firstNode = container.querySelector<HTMLElement>(focusableSel)
    firstNode?.focus()

    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return
      // 焦点在容器内且不在首尾 → 交给浏览器默认 Tab 序即可
      if (!container.contains(document.activeElement)) {
        event.preventDefault()
        moveFocus(event.shiftKey)
        return
      }
      const nodes = Array.from(container.querySelectorAll<HTMLElement>(focusableSel))
      if (nodes.length === 0) return
      const idx = nodes.indexOf(document.activeElement as HTMLElement)
      if (event.shiftKey && idx <= 0) {
        event.preventDefault()
        nodes[nodes.length - 1].focus()
      } else if (!event.shiftKey && idx >= nodes.length - 1) {
        event.preventDefault()
        nodes[0].focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      // 还原焦点：仅当触发元素仍在文档中（路由跳转后旧元素可能已被移除）
      if (triggerRef.current?.isConnected) triggerRef.current.focus()
    }
  }, [open, trapFocus])

  // document 级外点关闭：按下指针时目标不在容器内即关闭。
  // 用 pointerdown 而非 click——在触发按钮的 click 切换之前判定，避免「外点既关闭又误触」的竞态
  useEffect(() => {
    if (!open || !closeOnOutsidePointer) return
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target
      if (target instanceof Node && containerRef.current && !containerRef.current.contains(target)) {
        onCloseRef.current()
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open, closeOnOutsidePointer])

  // 外部点击（遮罩方案）：点击发生在 container 之外时关闭
  const overlayProps = {
    onClick: (e: React.MouseEvent) => {
      if (!closeOnOutsideClick) return
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) onCloseRef.current()
    },
    'aria-hidden': true as const,
    tabIndex: -1 as const,
  }

  return { containerRef, overlayProps }
}
