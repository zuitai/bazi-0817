// ============================================================
// 文件作用：二次确认弹窗（管理端危险操作必须走这里，红色高危按钮 + 原因输入）
// 使用方：  管理端封禁/删除/退款/改配置等危险动作
// 对外暴露：<ConfirmModal>
// 纪律：    UI 规范 §7：危险操作必须二次确认 + 原因输入（写入审计日志）；
//           无障碍 §8：用 useOverlay 接管 Esc / 外部点击 / 焦点陷阱，role=dialog aria-modal，
//           打开默认 focus 到"取消"按钮，关闭还原焦点给触发元素
// ============================================================

import { useState, useId } from 'react'
import { Button } from './Button'
import { useOverlay } from './useOverlay'

interface ConfirmModalProps {
  open: boolean
  title: string
  description: string
  confirmText?: string
  cancelText?: string
  requireReason?: boolean       // 是否必须输入原因（写入审计日志）
  danger?: boolean
  onConfirm: (reason: string) => void
  onCancel: () => void
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmText = '确认',
  cancelText = '取消',
  requireReason = false,
  danger = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const [reason, setReason] = useState('')
  const titleId = useId()
  // 关闭统一走 handleClose：无论取消、遮罩点击还是 Esc，都已输入的原因一并清空，
  // 避免下次打开时残留上一次的操作原因（旧实现只在确认后清空）
  const handleClose = () => {
    setReason('')
    onCancel()
  }
  const { containerRef, overlayProps } = useOverlay({ open, onClose: handleClose })

  if (!open) return null

  const canConfirm = !requireReason || reason.trim().length > 0

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* 遮罩：装饰性 + 点击关闭（点击在 container 外 → 关闭，由 overlayProps 统一处理） */}
      <div className="absolute inset-0 bg-ink/40" {...overlayProps} />
      {/* 弹窗本体 */}
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative bg-paper-soft border border-line rounded-md shadow-modal max-w-md w-full p-5"
      >
        <h3 id={titleId} className="text-lg text-ink mb-2 serif-title">{title}</h3>
        <p className="text-base text-ink-secondary mb-4">{description}</p>
        {requireReason && (
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            aria-label="操作原因"
            placeholder="请输入操作原因（必填，将写入审计日志）"
            className="w-full bg-paper-soft border border-line-soft rounded-md p-3 text-base text-ink mb-4 focus:border-green focus:outline-none resize-none transition-colors"
            rows={3}
          />
        )}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={handleClose} autoFocus>{cancelText}</Button>
          <Button
            variant={danger ? 'danger' : 'primary'}
            disabled={!canConfirm}
            onClick={() => {
              onConfirm(reason)
              setReason('')
            }}
          >
            {confirmText}
          </Button>
        </div>
      </div>
    </div>
  )
}
