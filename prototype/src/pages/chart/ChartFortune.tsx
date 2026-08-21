// ============================================================
// 文件作用：大运流年页（时间轴 + 8 步逐年 + 流年卡 + AI 深度解读会员块）
// 使用方：  路由 /chart/:id/fortune
// 对外暴露：<ChartFortune>
// 纪律：    时间轴绿圆点（与规范一致）；趋势色点 + 文字标签；
//           非会员点「AI 深度解读」→ 弹解锁引导（UnlockGuideModal）；锁定区「解锁完整解读」→ 生成骨架（GeneratingSkeleton）→ 完成展示会员解读占位；
//           取消兜底返回锁定态（loading → 完成 / 取消）
// ============================================================

import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { GeneratingSkeleton } from '../../components/ui/GeneratingSkeleton'
import { UnlockGuideModal } from '../../components/ui/UnlockGuideModal'
import { toast } from '../../components/ui/Toast'
import { fortuneSteps, liunianList } from '../../mocks/fortune'

const trendTone = { 吉: 'good-soft', 平: 'neutral-soft', 忌: 'bad-soft' } as const

// 释义生成阶段：锁定 / 生成中 / 已完成
type AiPhase = 'locked' | 'generating' | 'done'
/** 生成骨架展示时长（原型示意，真实为 AI 流式生成） */
const AI_DONE_MS = 1200

// 会员深度解读结果占位（纯示意，实际由 AI 生成）
const aiDeepRead = {
  title: 'AI 深度解读 · 近 12 年流年节奏',
  lead: '这一份盘以喜用神补水、木为主线。流年的吉忌是结构框架，具体应对需结合现实条件参考。',
  points: [
    { year: '2026 · 丙午', text: '火旺泄木、又逢食神主事，输出通道打开，宜把上半年铺开的事收成几个可交付的结果。', tone: '结构倾向偏忙' },
    { year: '2027 · 丁未', text: '官杀（火）持续偏重，节奏上宜守不宜攻；上半年提前安排复盘与减负。', tone: '结构倾向偏紧' },
    { year: '2030 · 庚戌', text: '正官透出、财库入库，规则感与稳定回报的倾向变强，适合把资源归拢。', tone: '结构倾向偏稳' },
  ],
}

export function ChartFortune() {
  const { id } = useParams()
  // 解锁引导弹窗开关（UnlockGuideModal 内部已用 useOverlay 桥接 Esc/外部点击/焦点陷阱）
  const [unlockOpen, setUnlockOpen] = useState(false)
  const [phase, setPhase] = useState<AiPhase>('locked')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])

  // 进入生成态：先骨架，到时后直接进「完成」
  const startGenerating = () => {
    setPhase('generating')
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setPhase('done'), AI_DONE_MS)
  }

  // 付费墙入口 / 锁定区的解锁入口 → 弹窗（生成中禁止重复触发）
  const handleUnlockClick = () => {
    if (phase === 'generating') return
    setUnlockOpen(true)
  }

  // 取消：回到锁定态（同步 toast 反馈）
  const handleCancel = () => {
    if (timer.current) clearTimeout(timer.current)
    setPhase('locked')
    toast.info('已取消本次解读')
  }

  return (
    <div className="container-page py-5">
      <span className="eyebrow">大运流年</span>
      <h1 className="page-title text-ink mt-2 mb-1">大运流年</h1>
      <p className="text-base text-ink-secondary mb-5">盘面 ID：{id} · 基于扶抑法喜忌评估</p>

      <Card bordered padding="lg">
        <div className="section-heading">
          <h2 className="section-title">大运 8 步时间轴</h2>
          <span className="text-2xs text-ink-muted">每步 10 年 · 共 8 步</span>
        </div>
        <div className="relative">
          {/* 时间轴线（绿色） */}
          <div className="absolute left-4 top-0 bottom-0 w-px bg-green-line hidden md:block" />
          <div className="space-y-3">
            {fortuneSteps.map((s) => (
              <div key={s.decade} className="md:pl-10 relative">
                {/* 时间轴圆点（绿色） */}
                <span className="hidden md:block absolute left-2.5 top-3 w-3 h-3 rounded-full bg-green border-2 border-paper-soft" />
                <div className="paper-card p-3">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div>
                      <div className="text-2xs text-ink-muted">第 {s.decade} 步 · {s.startAge}-{s.endAge} 岁</div>
                      <div className="serif-title text-xl text-ink mt-1">{s.label}</div>
                    </div>
                    <Badge tone={trendTone[s.trend as '吉' | '平' | '忌']}>{s.trend}</Badge>
                  </div>
                  <p className="text-2xs text-ink-secondary mt-2 leading-relaxed">{s.summary}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <Card padding="lg" className="mt-4">
        <div className="section-heading">
          <h2 className="section-title">流年（近 12 年）</h2>
          <Button variant="locked" size="sm" onClick={handleUnlockClick}>AI 深度解读（会员）</Button>
        </div>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
          {liunianList.map((ln) => (
            <div key={ln.year} className="paper-card p-2 text-center">
              <div className="text-2xs text-ink-secondary">{ln.year}</div>
              <div className="serif-title text-base text-ink">{ln.stem}{ln.branch}</div>
              <Badge tone={trendTone[ln.trend as '吉' | '平' | '忌']} className="mt-1">{ln.trend}</Badge>
            </div>
          ))}
        </div>
      </Card>

      {/* ===== 会员 AI 深度解读区（独立于免费版流年卡，明确标在会员区下方）===== */}
      <Card padding="lg" className="mt-4">
        <div className="section-heading mb-4">
          <h2 className="section-title flex items-center gap-2">
            <span aria-hidden>🔒</span>会员 AI 深度解读
          </h2>
          <span className="text-2xs text-ink-muted">解锁后查看完整解读</span>
        </div>

        {/* 生成骨架：显示「解读生成中…」 */}
        {phase === 'generating' && (
          <GeneratingSkeleton
            variant="chat"
            hint="AI 正在整理流年详细解读…"
            cancellable
            onCancel={handleCancel}
          />
        )}

        {/* 完成区：会员解读占位 */}
        {phase === 'done' && (
          <div className="space-y-4">
            <div className="pt-1">
              <h3 className="serif-title text-lg text-ink">{aiDeepRead.title}</h3>
              <p className="text-sm text-ink-secondary mt-1 leading-relaxed">{aiDeepRead.lead}</p>
            </div>
            <ul className="space-y-2">
              {aiDeepRead.points.map((p) => (
                <li key={p.year} className="paper-card p-3">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-sm text-ink">{p.year}</strong>
                    <Badge tone="neutral-soft">{p.tone}</Badge>
                  </div>
                  <p className="text-sm text-ink-secondary mt-1 leading-relaxed">{p.text}</p>
                </li>
              ))}
            </ul>
            <p className="text-2xs text-ink-muted border-t border-line-soft pt-3">
              以上为原型示意占位；实际为 AI 深度解读，仅供娱乐参考，不构成医疗、投资、法律或婚恋决策建议。
            </p>
          </div>
        )}

        {/* 锁定区：未解锁时显示付费引导 + 解锁入口 */}
        {phase === 'locked' && (
          <div className="space-y-4">
            <p className="text-sm text-ink-secondary leading-relaxed">
              会员可解锁近 12 年流年与 8 步大运的逐段深度解读：结合喜用神、十神结构与现实节奏，给出方向性提示，不作为固定结论。
            </p>
            <div className="flex flex-wrap gap-2">
              <Button variant="locked" size="sm" onClick={startGenerating}>
                <span aria-hidden>🔒</span>
                解锁完整解读
              </Button>
              <Button variant="ghost" size="sm" onClick={handleUnlockClick}>了解会员</Button>
            </div>
          </div>
        )}
      </Card>

      {/* 解锁引导弹窗：UnlockGuideModal 内部已用 useOverlay 桥接（Esc / 外部点击 / 焦点陷阱） */}
      <UnlockGuideModal
        open={unlockOpen}
        onClose={() => setUnlockOpen(false)}
        featureName="AI 深度解读（会员）"
        benefit="查看近 12 年流年与 8 步大运的逐段方向性解读"
      />
    </div>
  )
}