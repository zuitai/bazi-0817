// ============================================================
// 文件作用：AI 生成中骨架屏（按场景分 report / chat / short 三种 variant）
// 使用方：  后续批次（3）AI 页面 —— 报告/对话/单卡 生成中状态
// 对外暴露：<GeneratingSkeleton>
// 纪律：    占位条 bg-paper-sunk + animate-pulse，卡片 paper-card，全部走 token（§1.1）；elapsedSeconds >= 30 切换提示语并显式给"取消"按钮（§6）
// ============================================================

import type { ReactNode } from 'react'

type GeneratingVariant = 'report' | 'chat' | 'short'

interface GeneratingSkeletonProps {
  variant?: GeneratingVariant
  /** 顶部提示文案（默认"解读生成中…"） */
  hint?: string
  /** 是否显示取消按钮（默认 true） */
  cancellable?: boolean
  /** 取消按钮回调 */
  onCancel?: () => void
  /** 已等待秒数（外部传入，超 30 秒建议切提示语） */
  elapsedSeconds?: number
  className?: string
}

/** 占位条：凹陷底色 + 脉冲动效 */
function Bar({ className = '' }: { className?: string }) {
  return <div className={`bg-paper-sunk rounded-sm animate-pulse ${className}`} />
}

/** 顶部提示区：文案 + 旋转图标；超 30 秒提示可取消 */
function GeneratorHint({
  hint,
  elapsedSeconds,
  cancellable,
  onCancel,
}: {
  hint?: string
  elapsedSeconds?: number
  cancellable: boolean
  onCancel?: () => void
}) {
  const slow = (elapsedSeconds ?? 0) >= 30
  return (
    <div className="flex items-center gap-3 mb-4">
      <svg
        className="animate-spin text-green"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.4 0 0 5.4 0 12h4z" />
      </svg>
      <span className={`text-2xs ${slow ? 'text-ink-secondary' : 'text-ink-secondary'}`}>
        {slow ? '生成时间较长，可继续等待或取消' : (hint ?? '解读生成中…')}
      </span>
      {slow && cancellable && (
        <button
          type="button"
          onClick={onCancel}
          className="ml-auto px-3 py-1 text-2xs text-red border border-red-line rounded-full hover:bg-red-soft transition-colors"
        >
          取消
        </button>
      )}
    </div>
  )
}

/** report：3 个章节卡骨架（标题条 + 4 行段落条） */
function ReportSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      {[0, 1, 2].map((i) => (
        <div key={i} className="paper-card p-6">
          <Bar className="h-5 w-1/3 mb-4" />
          <div className="flex flex-col gap-2">
            <Bar className="h-3 w-full" />
            <Bar className="h-3 w-full" />
            <Bar className="h-3 w-5/6" />
            <Bar className="h-3 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  )
}

/** chat：1 条消息骨架（头像 + 名字 + 3 行段落）+ 顶部"思考中…"气泡 */
function ChatSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <div className="paper-card p-4 max-w-[260px]">
        <p className="text-2xs text-ink-secondary">思考中…</p>
      </div>
      <div className="paper-card p-4 flex gap-3">
        <div className="w-10 h-10 rounded-full bg-paper-sunk animate-pulse shrink-0" />
        <div className="flex-1">
          <Bar className="h-3 w-16 mb-3" />
          <div className="flex flex-col gap-2">
            <Bar className="h-3 w-full" />
            <Bar className="h-3 w-full" />
            <Bar className="h-3 w-2/3" />
          </div>
        </div>
      </div>
    </div>
  )
}

/** short：1 张紧凑卡（图标 + 1 行标题 + 2 行段落） */
function ShortSkeleton() {
  return (
    <div className="paper-card p-4 flex items-start gap-3">
      <div className="w-9 h-9 rounded-md bg-paper-sunk animate-pulse shrink-0" />
      <div className="flex-1">
        <Bar className="h-3 w-1/3 mb-3" />
        <div className="flex flex-col gap-2">
          <Bar className="h-3 w-full" />
          <Bar className="h-3 w-3/4" />
        </div>
      </div>
    </div>
  )
}

export function GeneratingSkeleton({
  variant = 'report',
  hint,
  cancellable = true,
  onCancel,
  elapsedSeconds,
  className = '',
}: GeneratingSkeletonProps) {
  let body: ReactNode
  if (variant === 'chat') body = <ChatSkeleton />
  else if (variant === 'short') body = <ShortSkeleton />
  else body = <ReportSkeleton />

  return (
    <div className={className} role="status" aria-label="内容生成中">
      <GeneratorHint hint={hint} elapsedSeconds={elapsedSeconds} cancellable={cancellable} onCancel={onCancel} />
      {body}
    </div>
  )
}