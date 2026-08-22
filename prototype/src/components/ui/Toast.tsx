// ============================================================
// 文件作用：Toast 极简实现（用全局事件总线 + 单一容器）—— 与旧项目风格一致
// 使用方：  任何需要「操作成功/失败」反馈的页面
// 对外暴露：toast.success / toast.error / toast.info 三个函数；<ToastHost /> 挂在 Layout
// 纪律：    成功 = 绿；错误 = 红；信息 = 金色（与旧项目 meta-state/meta-badge-danger 对齐）；
//           容器 aria-live=polite，错误单条 role=alert（§6 失败必须可见 / §8 无障碍）；
//           每条右上角有关闭按钮；上限 5 条，超出挤掉最老；error 默认 5000ms，success/info 默认 2400ms
// 层级：    z-[120] 高于 sticky header(z-100) 与移动抽屉(z-110)，top-20(80px) 落在
//           header(--header-h:76px) 之下——操作反馈不再被顶栏遮住
// ============================================================

import { useEffect, useState } from 'react'

type ToastType = 'success' | 'error' | 'info'

interface ToastItem {
  id: number
  type: ToastType
  message: string
}

let toastCounter = 0
const listeners: Array<(items: ToastItem[]) => void> = []
let items: ToastItem[] = []

function emit() {
  listeners.forEach((fn) => fn([...items]))
}

function push(type: ToastType, message: string, duration?: number) {
  const id = ++toastCounter
  items = [...items, { id, type, message }]
  // 上限 5 条：超出时移除最老的
  if (items.length > 5) items = items.slice(1)
  emit()
  const ms = duration ?? (type === 'error' ? 5000 : 2400)
  setTimeout(() => {
    items = items.filter((it) => it.id !== id)
    emit()
  }, ms)
}

/** 立即移除指定 id 的 toast（供手动关闭按钮调用） */
function dismiss(id: number) {
  items = items.filter((it) => it.id !== id)
  emit()
}

export const toast = {
  success: (msg: string) => push('success', msg),
  error: (msg: string) => push('error', msg),
  info: (msg: string) => push('info', msg),
}

export function ToastHost() {
  const [list, setList] = useState<ToastItem[]>([])
  useEffect(() => {
    const fn = (next: ToastItem[]) => setList(next)
    listeners.push(fn)
    return () => {
      const idx = listeners.indexOf(fn)
      if (idx >= 0) listeners.splice(idx, 1)
    }
  }, [])

  return (
    <div
      className="fixed top-20 right-4 z-[120] flex flex-col gap-2 pointer-events-none"
      aria-live="polite"
      aria-atomic="false"
    >
      {list.map((it) => {
        const cls =
          it.type === 'success'
            ? 'bg-paper-soft border-green-line text-green'
            : it.type === 'error'
            ? 'bg-red-soft border-red-line text-red'
            : 'bg-gold-soft border-gold-line text-gold-text'
        return (
          <div
            key={it.id}
            role={it.type === 'error' ? 'alert' : 'status'}
            className={`px-4 py-2 border ${cls} rounded-md shadow-overlay text-base pointer-events-auto font-ui flex items-start gap-2`}
          >
            <span>{it.message}</span>
            <button
              type="button"
              aria-label="关闭"
              onClick={() => dismiss(it.id)}
              className="shrink-0 ml-1 text-ink-muted hover:text-ink transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        )
      })}
    </div>
  )
}
