// ============================================================
// 文件作用：会员内容解锁引导弹窗（全站 AI 锁定入口的统一跳转引导）
// 使用方：  Calendar / Daily / Compat / ChartReport / ChartFortune 等会员锁定页面
// 对外暴露：<UnlockGuideModal>
//           可选 prop onConfirm：「确认开通」回调 —— 传入时弹窗内追加"开通并解锁"
//           主按钮，点击后触发 onConfirm 并关闭弹窗（用于原型内直接进入生成流程，
//           如 ChartFortune）；不传时不渲染该按钮，弹窗行为与旧版完全一致
// 纪律：    文案固定用 UI 规范 §5 —— "这是会员内容——解锁后查看完整解读"；
//           featureName 与 benefit 同时传入时都展示：功能名进正文强调，利益点作补充说明；
//           "暂不需要"= 仅关闭弹窗（不诱导、不强推）；定价跳转走 <Link to="/pricing">，
//           链接直接承载 .btn 样式——禁止 <a> 内嵌 <button> 的无效 HTML
// ============================================================

import { useId } from 'react'
import { Link } from 'react-router-dom'
import { useOverlay } from './useOverlay'
import { Button } from './Button'
import { LockIcon } from './LockIcon'

interface UnlockGuideModalProps {
  open: boolean
  onClose: () => void
  /** 当前被锁的功能名（如"AI 深度解读"/"完整报告"/"AI 增强版每日指引"） */
  featureName: string
  /** 简短的利益描述（1 句话，可选） */
  benefit?: string
  /**
   * 确认开通回调（可选）：传入时弹窗内追加"开通并解锁"主按钮，
   * 点击后先触发本回调、再关闭弹窗 —— 供页面在用户确认后直接进入生成流程；
   * 不传则不渲染该按钮，保持旧行为（仅"暂不需要"与"前往定价"）
   */
  onConfirm?: () => void
}

export function UnlockGuideModal({ open, featureName, benefit, onClose, onConfirm }: UnlockGuideModalProps) {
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
          <LockIcon size={16} />
          这是会员内容
        </h3>
        <p className="text-md text-ink-secondary mb-1">解锁「{featureName}」后查看完整解读</p>
        {benefit && <p className="text-base text-ink-secondary mb-4">{benefit}</p>}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose} autoFocus>
            暂不需要
          </Button>
          {/* 链接直接带按钮样式，避免 a 嵌 button 的无效 HTML（§8 语义化） */}
          <Link to="/pricing" className="btn btn-primary">
            前往定价
          </Link>
          {/* 确认开通主按钮：仅当页面传入 onConfirm 时出现（如 ChartFortune 确认后进入生成态）；
              先触发回调再关闭，保证页面状态切换与弹窗收起同步完成 */}
          {onConfirm && (
            <Button variant="primary" onClick={() => { onConfirm(); onClose() }}>
              开通并解锁
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
