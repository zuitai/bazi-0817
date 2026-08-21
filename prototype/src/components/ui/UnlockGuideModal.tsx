// ============================================================
// 文件作用：会员内容解锁引导弹窗（全站 AI 锁定入口的统一跳转引导）
// 使用方：  后续批次（2-6）各 AI / 会员锁定页面
// 对外暴露：<UnlockGuideModal>
// 纪律：    文案固定用 UI 规范 §5 —— "这是会员内容——解锁后查看完整解读"；定价跳转走 <Link to="/pricing">（路由批次 6 建）
// ============================================================

import { useId } from 'react'
import { Link } from 'react-router-dom'
import { useOverlay } from './useOverlay'
import { Button } from './Button'

interface UnlockGuideModalProps {
  open: boolean
  onClose: () => void
  /** 当前被锁的功能名（如"AI 深度解读"/"完整报告"/"AI 增强版每日指引"） */
  featureName: string
  /** 简短的利益描述（1 句话，可选） */
  benefit?: string
}

export function UnlockGuideModal({ open, featureName, benefit, onClose }: UnlockGuideModalProps) {
  const titleId = useId()
  const { containerRef, overlayProps } = useOverlay({ open, onClose })

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* 遮罩：装饰性 + 点击关闭（点击在 container 外 → 关闭，由 overlayProps 统一处理） */}
      <div className="absolute inset-0 bg-ink/40" {...overlayProps} />
      {/* 弹窗本体：纸卡 + 弹窗阴影，dialog 语义由 overlayProps 的 container 提供 */}
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative paper-card shadow-modal rounded-lg max-w-md w-full p-6"
      >
        <h3 id={titleId} className="text-xl text-ink serif-title mb-2 flex items-center gap-2">
          <span aria-hidden>🔒</span>
          这是会员内容
        </h3>
        <p className="text-md text-ink-secondary mb-1">解锁后查看完整解读</p>
        {benefit && <p className="text-base text-ink-secondary mb-4">{benefit}</p>}
        {!benefit && <p className="text-base text-ink-secondary mb-2">{featureName}</p>}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose} autoFocus>
            了解更多
          </Button>
          <Link to="/pricing">
            <Button variant="primary">前往定价</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}