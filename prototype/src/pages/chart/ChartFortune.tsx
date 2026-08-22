// ============================================================
// 文件作用：大运流年页（时间轴 + 8 步逐年 + 流年卡 + AI 深度解读会员块）
// 使用方：  路由 /chart/:id/fortune
// 对外暴露：<ChartFortune>
// 纪律：    时间轴绿圆点移动端与桌面均显示（移动端为简化竖线结构）；
//           趋势色点 + 文字标签；
//           所有 AI 生成入口（含锁定区主 CTA）一律先弹 UnlockGuideModal，
//           弹窗内点"开通并解锁"（onConfirm → startGenerating）确认后才进入生成，
//           禁止直通生成（老板拍板项，见 docs/决策/2026-08-21）；
//           状态机四态：locked / generating / done / error，失败可重试；
//           页头展示人物与日主口径，不暴露对用户无意义的盘面 ID
// 信息减负（G3，2026-08-22）：① 补面包屑（律五·二级页一律有返回路径，
//           与 ChartDetail/CelebrityDetail 等二级页同款模式）；
//           ② 解锁入口 3 处同指一个弹窗收敛为 1 主（会员区「解锁完整解读」primary）
//           + 1 辅（流年卡头文字链接），「了解会员」第 3 入口删除（律二）；
//           ③ 完成态页尾免责行删除（全局页脚已有，律一）；
//           ④ 大运序列已对齐 mocks/report.ts 的正确逆排（辛未/庚午/己巳/戊辰/丁卯…，
//           3 岁起运，见 fortune.ts 头注释）。
// ============================================================

import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { LockIcon } from '../../components/ui/LockIcon'
import { GeneratingSkeleton } from '../../components/ui/GeneratingSkeleton'
import { UnlockGuideModal } from '../../components/ui/UnlockGuideModal'
import { toast } from '../../components/ui/Toast'
import { fortuneSteps, liunianList } from '../../mocks/fortune'

const trendTone = { 吉: 'good-soft', 平: 'neutral-soft', 忌: 'bad-soft' } as const

// 释义生成阶段：锁定 / 生成中 / 已完成 / 失败
type AiPhase = 'locked' | 'generating' | 'done' | 'error'
/** 生成骨架展示时长（原型示意，真实为 AI 流式生成） */
const AI_DONE_MS = 1200

// 会员深度解读结果占位（纯示意，实际由 AI 生成；十神措辞与乙木日主口径一致）
const aiDeepRead = {
  title: 'AI 深度解读 · 近 12 年流年节奏',
  lead: '这一份盘以喜用神补水、木为主线。流年的吉忌是结构框架，具体应对需结合现实条件参考。',
  points: [
    { year: '2026 · 丙午', text: '火旺泄木、又逢伤官主事，输出通道打开，宜把上半年铺开的事收成几个可交付的结果。', tone: '结构倾向偏忙' },
    { year: '2027 · 丁未', text: '食伤（火）持续泄秀，节奏上宜守不宜攻；上半年提前安排复盘与减负。', tone: '结构倾向偏紧' },
    { year: '2030 · 庚戌', text: '正官透出、财库入库，规则感与稳定回报的倾向变强，适合把资源归拢。', tone: '结构倾向偏稳' },
  ],
}

export function ChartFortune() {
  // 解锁引导弹窗开关（UnlockGuideModal 内部已用 useOverlay 桥接 Esc/外部点击/焦点陷阱）
  const [unlockOpen, setUnlockOpen] = useState(false)
  const [phase, setPhase] = useState<AiPhase>('locked')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  // 生成尝试计数：驱动「每第 3 次模拟失败」的确定性演示规则
  const attempts = useRef(0)

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])

  // 进入生成态：先骨架，到时后进「完成」或「失败」。
  // 原型演示规则：每第 3 次生成模拟一次失败（确定性、可复现），
  // 用于展示 error 态与重试分支；真实工程中由接口结果驱动。
  const startGenerating = () => {
    attempts.current += 1
    const willFail = attempts.current % 3 === 0
    setPhase('generating')
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setPhase(willFail ? 'error' : 'done'), AI_DONE_MS)
  }

  // 所有解锁入口（付费墙按钮 / 锁定区主 CTA / 了解会员）统一先弹引导弹窗，
  // 生成中禁止重复触发；弹窗内不做任何直通生成。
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
      {/* 律五·路径闭环：二级页面包屑（与其他二级页同款模式，上级「我的命盘」即可返回） */}
      <nav className="flex items-center gap-2 mb-4 text-2xs text-ink-muted" aria-label="面包屑">
        <Link className="hover:text-green" to="/">首页</Link>
        <span aria-hidden="true">/</span>
        <Link className="hover:text-green" to="/chart/demo">我的命盘</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">大运流年</span>
      </nav>
      <h1 className="page-title text-ink mt-2 mb-1">大运流年</h1>
      {/* 人物与口径展示，替代对用户无意义的盘面 ID（页头小字不复述 h1，防重复） */}
      <p className="text-base text-ink-secondary mb-5">林遥 · 乙木日主 · 基于扶抑法喜忌评估</p>

      <Card bordered padding="lg">
        <div className="section-heading">
          <h2 className="section-title">大运 8 步时间轴</h2>
          {/* 律二：数字 tabular-nums，与文字混排时列位稳定 */}
          <span className="text-2xs text-ink-muted tabular-nums">每步 10 年 · 共 8 步</span>
        </div>
        <div className="relative">
          {/* 时间轴线（律四辅助线分层）：绿色轴线透明度降至 40%，退为辅助层，不与卡片内容抢视线 */}
          <div className="absolute left-2 md:left-4 top-0 bottom-0 w-px bg-green-line opacity-40" />
          <div className="space-y-3">
            {fortuneSteps.map((s, i) => {
              /* 当前步（第 3 步 23–32 岁，与 report.ts 林遥统一盘叙事同口径）：
                 选中态纪律——绿描边 + 浅绿底 + 标签 700，其余步减淡为 muted（律四锚点强调） */
              const isNow = i === 2
              return (
              <div key={s.decade} className="pl-6 md:pl-10 relative">
                {/* 时间轴圆点（绿色）：移动端小号、桌面大号，均与轴线对齐；当前步实心绿加大一档强调 */}
                <span className={`absolute left-1 md:left-2.5 top-3 rounded-full bg-green border-2 border-paper-soft ${isNow ? 'w-3 h-3 md:w-3.5 md:h-3.5' : 'w-2 h-2 md:w-3 md:h-3'}`} />
                {/* 卡片信息密度：步序说明与干支并排成单行（原先两行叠放导致卡片过高）；
                    吉/平/忌徽章绝对定位在卡片右上角同一基准线（top-3 right-3），
                    8 张卡垂直位置完全一致；pr-16 给徽章让位，避免长干支与其重叠 */}
                <div className={`paper-card p-3 relative${isNow ? ' border-green bg-green-soft' : ''}`}>
                  <Badge tone={trendTone[s.trend as '吉' | '平' | '忌']} className="absolute top-3 right-3">{s.trend}</Badge>
                  <div className="pr-16">
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className={`serif-title text-xl text-ink${isNow ? ' font-bold' : ''}`}>{s.label}</span>
                      {/* 律四：年龄/步序为辅助标签，当前步 700 提亮、其余减淡；数字 tabular-nums（律二） */}
                      <span className={`text-2xs tabular-nums${isNow ? ' text-ink font-bold' : ' text-ink-muted'}`}>第 {s.decade} 步 · {s.startAge}-{s.endAge} 岁</span>
                    </div>
                    {/* 律四：辅助说明与主内容垂直间距 ≥12px（原 mt-1 仅 4px） */}
                    <p className="text-2xs text-ink-secondary mt-3 leading-relaxed">{s.summary}</p>
                  </div>
                </div>
              </div>
              )
            })}
          </div>
        </div>
      </Card>

      <Card padding="lg" className="mt-4">
        <div className="section-heading">
          <h2 className="section-title">流年（近 12 年）</h2>
          {/* 律二·辅入口：流年卡头降为文字链接（第 3 级操作形态），与会员区主按钮同指一个解锁弹窗 */}
          <button
            type="button"
            className="inline-flex items-center gap-1 min-h-11 text-2xs text-green underline underline-offset-4 hover:text-green-2"
            onClick={handleUnlockClick}
          >
            <LockIcon size={12} />AI 深度解读 · 会员
          </button>
        </div>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
          {liunianList.map((ln) => (
            <div key={ln.year} className="paper-card p-2 text-center">
              {/* 律二：年份是卡面主数字——比趋势徽章大一级（15px/700）+ tabular-nums；干支保持楷体主导 */}
              <div className="text-sm text-ink font-bold tabular-nums">{ln.year}</div>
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
            <LockIcon size={16} />会员 AI 深度解读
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

        {/* 失败区：可见的错误反馈 + 重试（§6 失败必须可见且可重试） */}
        {phase === 'error' && (
          <div className="rounded-md border border-red-line bg-red-soft p-4">
            <p className="text-sm text-red font-bold">解读生成失败，可能是网络波动。</p>
            <p className="text-2xs text-ink-secondary mt-1">本次未产生任何额度扣减，可直接重试。</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <Button variant="secondary" size="sm" onClick={startGenerating}>重试</Button>
              <Button variant="ghost" size="sm" onClick={() => setPhase('locked')}>返回</Button>
            </div>
          </div>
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
            {/* G3（律一）：页尾免责删除——标准免责句只保留全局页脚（UserLayout）一处 */}
          </div>
        )}

        {/* 锁定区：未解锁时显示付费引导 + 解锁入口（主 CTA 同样先弹窗，不直通生成） */}
        {phase === 'locked' && (
          <div className="space-y-4">
            <p className="text-sm text-ink-secondary leading-relaxed">
              会员可解锁近 12 年流年与 8 步大运的逐段深度解读：结合喜用神、十神结构与现实节奏，给出方向性提示，不作为固定结论。
            </p>
            <div className="flex flex-wrap gap-2">
              {/* 律二·一屏一主：本页唯一 primary（同目标 3 入口收敛后）；仍先弹窗、确认后才生成 */}
              <Button variant="primary" size="sm" onClick={handleUnlockClick}>
                解锁完整解读
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* 解锁引导弹窗：UnlockGuideModal 内部已用 useOverlay 桥接（Esc / 外部点击 / 焦点陷阱）；
          onConfirm 接 startGenerating —— 用户在弹窗内点"开通并解锁"确认后，
          关闭弹窗并立即进入生成态，完成「先弹窗、确认后再生成」链路的最后一环 */}
      <UnlockGuideModal
        open={unlockOpen}
        onClose={() => setUnlockOpen(false)}
        onConfirm={startGenerating}
        featureName="AI 深度解读（会员）"
        benefit="查看近 12 年流年与 8 步大运的逐段方向性解读"
      />
    </div>
  )
}
