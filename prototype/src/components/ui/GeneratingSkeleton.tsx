// ============================================================
// 文件作用：AI 生成中骨架屏（按场景分 report / chat / short 三种 variant）
// 使用方：  ChartReport / ChartChat / ChartFortune 的生成中状态
// 对外暴露：<GeneratingSkeleton>
// 纪律：    占位条 bg-paper-sunk + animate-pulse，卡片 paper-card，全部走 token（§1.1）；
//           等待 >= 30 秒切提示语并显式给"取消"按钮（§6：页面内任何"生成中"超过 30 秒 → 提示可能超时并可取消）；
//           计时来源二选一：外部传 elapsedSeconds 时优先用外部值（受控），
//           未传时组件内置秒表自行计时——调用方什么都不用做也能出现超时提示
// ============================================================

import { useEffect, useState, type ReactNode } from 'react'

type GeneratingVariant = 'report' | 'chat' | 'short'

interface GeneratingSkeletonProps {
  variant?: GeneratingVariant
  /** 顶部提示文案（默认"解读生成中…"） */
  hint?: string
  /** 是否显示取消按钮（默认 true） */
  cancellable?: boolean
  /** 取消按钮回调 */
  onCancel?: () => void
  /** 已等待秒数（可选；传入后以外部值为准，组件不再自己计时） */
  elapsedSeconds?: number
  className?: string
}

/** 占位条：凹陷底色 + 脉冲动效 */
function Bar({ className = '' }: { className?: string }) {
  return <div className={`bg-paper-sunk rounded-sm animate-pulse ${className}`} />
}

/** 顶部提示区：文案 + 旋转图标；等待超 30 秒提示可取消（§6） */
function GeneratorHint({
  hint,
  seconds,
  cancellable,
  onCancel,
}: {
  hint?: string
  seconds: number
  cancellable: boolean
  onCancel?: () => void
}) {
  const slow = seconds >= 30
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
      {/* 正常态墨色次级正文；超时警示转红色，与"取消"按钮的红色语义一致 */}
      <span className={`text-2xs ${slow ? 'text-red' : 'text-ink-secondary'}`}>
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
  // 计时来源：外部传了 elapsedSeconds 就完全用外部值（受控模式）；
  // 否则内置秒表从挂载起每秒 +1——三处调用方不传参也有"超 30 秒提示 + 取消"
  const hasExternalSeconds = typeof elapsedSeconds === 'number'
  const [internalSeconds, setInternalSeconds] = useState(0)
  useEffect(() => {
    if (hasExternalSeconds) return
    setInternalSeconds(0)
    const timer = window.setInterval(() => setInternalSeconds((s) => s + 1), 1000)
    return () => window.clearInterval(timer)
  }, [hasExternalSeconds])
  const seconds = hasExternalSeconds ? (elapsedSeconds as number) : internalSeconds

  let body: ReactNode
  if (variant === 'chat') body = <ChatSkeleton />
  else if (variant === 'short') body = <ShortSkeleton />
  else body = <ReportSkeleton />

  return (
    <div className={className} role="status" aria-label="内容生成中">
      <GeneratorHint hint={hint} seconds={seconds} cancellable={cancellable} onCancel={onCancel} />
      {body}
    </div>
  )
}