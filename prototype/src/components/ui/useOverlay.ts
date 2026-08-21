// ============================================================
// 文件作用：弹层（弹窗/下拉/抽屉）共用的交互三件套 hook —— Esc 关闭 + 焦点陷阱 + 外部点击关闭
// 使用方：  ConfirmModal、LanguageSwitcher、UserLayout 移动抽屉，后续 AI 解锁引导等弹层
// 对外暴露：useOverlay()，返回 containerRef / overlayProps
// 纪律：    open 时才挂监听；open=false 时把焦点还原给触发元素（无障碍 §8）
// ============================================================

import { useEffect, useRef } from 'react'

export interface UseOverlayOptions {
  open: boolean
  onClose: () => void
  /** 是否启用焦点陷阱（默认 true） */
  trapFocus?: boolean
  /** 是否启用外部点击关闭（默认 true） */
  closeOnOutsideClick?: boolean
  /** 是否启用 Esc 关闭（默认 true） */
  closeOnEsc?: boolean
}

export function useOverlay<T extends HTMLElement = HTMLDivElement>(options: UseOverlayOptions): {
  /** 绑到容器根节点的 ref */
  containerRef: React.RefObject<T>
  /** 绑到遮罩节点的 props（onClick + tabIndex） */
  overlayProps: { onClick: (e: React.MouseEvent) => void; 'aria-hidden': boolean; tabIndex: -1 }
} {
  const { open, onClose, trapFocus = true, closeOnOutsideClick = true, closeOnEsc = true } = options
  const containerRef = useRef<T>(null)
  // 记录打开前的触发元素，关闭时还原焦点
  const triggerRef = useRef<HTMLElement | null>(null)

  // Esc 关闭：仅在 open 时监听，卸载时清理
  useEffect(() => {
    if (!open || !closeOnEsc) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, closeOnEsc, onClose])

  // 焦点陷阱：打开时记录触发元素并把焦点移入容器，循环 Tab；关闭时还原焦点
  useEffect(() => {
    if (!open) {
      // 关闭时把焦点还给触发元素
      if (trapFocus) triggerRef.current?.focus()
      return
    }
    if (!trapFocus) return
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
    return () => window.removeEventListener('keydown', onKey)
  }, [open, trapFocus, onClose])

  // 外部点击：点击发生在 container 之外时关闭
  const overlayProps = {
    onClick: (e: React.MouseEvent) => {
      if (!closeOnOutsideClick) return
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) onClose()
    },
    'aria-hidden': true as const,
    tabIndex: -1 as const,
  }

  return { containerRef, overlayProps }
}