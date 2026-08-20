// ============================================================
// 文件作用：Toast 极简实现（用全局事件总线 + 单一容器）—— 与旧项目风格一致
// 使用方：  任何需要「操作成功/失败」反馈的页面
// 对外暴露：toast.success / toast.error / toast.info 三个函数；<ToastHost /> 挂在 Layout
// 纪律：    成功 = 绿；错误 = 红；信息 = 金色（与旧项目 meta-state/meta-badge-danger 对齐）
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

function push(type: ToastType, message: string) {
  const id = ++toastCounter
  items = [...items, { id, type, message }]
  emit()
  setTimeout(() => {
    items = items.filter((it) => it.id !== id)
    emit()
  }, 2400)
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
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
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
            className={`px-4 py-2 border ${cls} rounded-md shadow-overlay text-base pointer-events-auto font-ui`}
          >
            {it.message}
          </div>
        )
      })}
    </div>
  )
}
