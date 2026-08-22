// ============================================================
// 文件作用：会员定价页（/pricing）—— 把全站挂着的定价入口真正落地
// 使用方：  src/router.tsx（UserLayout children 内注册 pricing 路由）
// 对外暴露：<Pricing>
// 纪律：    desktop-shell + container-page 视觉；用 Card/Button/Badge；
//           金额与次数只从 mocks/pricing.ts 真源读取，页面不裸硬编码；
//           当前会员档位动态读 meUser.membership（兼容任意值）：命中的档卡标
//           「当前方案」徽标、CTA 改「续费」；价格数字用 sr-only 文本 + aria-hidden
//           视觉层的结构承载（裸 span aria-label 在部分读屏下不稳定）；
//           禁裸 hex，颜色/字号全走设计令牌；免责不承诺、不绝对化；
//           信息减负批次G2（2026-08-22）：购买入口收敛——三档中仅推荐档（recommended 真源）
//           保留 primary，另两档降描边；「演示不扣款」提示全页仅保留底部 CTA 旁一处；
//           页内免责句删除（全局页脚已有同一句，律一）。
// ============================================================

import { Link } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { toast } from '../../components/ui/Toast'
import { Icon } from '../../components/ui/Icon'
import { pricePlans, priceAddons, priceFAQ, priceBenefitMeta } from '../../mocks/pricing'
import { meUser } from '../../mocks/me'

// 会员档位展示名（对齐 me.ts / Orders.tsx，避免页面另造）
const PLAN_NAME: Record<string, string> = {
  free: '未订阅',
  monthly: '月度会员',
  yearly: '年度会员',
}

// 演示购买：不接支付，仅提示不可真实扣款（任务书约定，不跳支付/不放贷）
function handleUpgrade(name: string) {
  toast.info(`这是演示原型，不会真实扣款。您选择的「${name}」仅作交互演示。`)
}

export function Pricing() {
  // 当前会员档位（mock 读 meUser.membership），用于「现有会员提示」
  const activePlan = PLAN_NAME[meUser.membership] ?? '未订阅'
  const isMember = meUser.membership !== 'free'

  return (
    <main className="container-page py-5" id="main">
      {/* ============ 页头（真面包屑 + 标题区，替代原先只剩孤立小字的占位） ============ */}
      <header className="text-center mb-10" style={{ marginTop: 'var(--page-gap)' }}>
        <nav className="breadcrumb justify-center" aria-label="面包屑">
          <Link to="/">首页</Link><span aria-hidden="true">/</span>
          <span aria-current="page">会员定价</span>
        </nav>
        <h1 className="serif-title text-4xl text-ink-strong mb-3 mt-2">解锁完整解读</h1>
        <p className="text-lg text-ink-secondary leading-snug" style={{ maxWidth: 560, margin: '0 auto' }}>
          排盘免费、报告逐章解读。会员解锁完整报告的付费内容，并附 PDF 导出与每月追问额度，看清可核对的人生节律。
        </p>
      </header>

      {/* ============ 三方案定价卡 ============ */}
      <section className="grid gap-6 lg:grid-cols-3" aria-label="会员价格方案">
        {pricePlans.map((plan) => {
          const isRecommended = !!plan.recommended
          // 当前档位：与 meUser.membership 命中即标「当前方案」；免费档无「续费」概念
          const isCurrentPlan = plan.key === meUser.membership && plan.key !== 'free'
          // 律二：数字与货币符号分层渲染——数字 28px/700/tabular-nums，¥ 由 .price-currency 0.5em 上标弱化
          const priceNum = plan.key === 'free' ? 0 : plan.key === 'yearly' ? plan.yearlyPrice : plan.monthlyPrice
          const priceText = `¥${priceNum}`
          const period =
            plan.key === 'yearly'
              ? ' / 年'
              : plan.key === 'monthly'
              ? ' / 月'
              : ''
          return (
            <Card
              key={plan.key}
              hoverLift
              bordered={isRecommended}
              className={`relative flex flex-col ${isRecommended ? 'shadow-sheen-lifted ring-2 ring-green' : ''}`}
              padding="lg"
            >
              {/* 推荐 / 当前方案两徽章：合并进同一个顶部居中容器，水平并列、间距 4px
                  （gap-1），替代原先分别钉在居中与右上造成的同线拥挤 */}
              {(isRecommended || isCurrentPlan) && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 flex items-center gap-1">
                  {isRecommended && <Badge tone="gold" className="badge-law5">推荐</Badge>}
                  {isCurrentPlan && <Badge tone="green" className="badge-law5">当前方案</Badge>}
                </div>
              )}
              <div className="mb-4">
                <h3 className="text-xl font-semibold mb-1">{plan.name}</h3>
                <div className="flex items-baseline gap-2">
                  {/* 价格结构：sr-only 完整读法 + aria-hidden 视觉层（裸 span aria-label 支持不稳）。
                      律二：数字 28px/700/tabular-nums；¥ 0.5em 上标弱化；周期单位 0.6em 弱化（样式在 account.css §12） */}
                  <span className="text-2xl font-bold tabular-nums text-ink">
                    <span className="sr-only">{`${priceText}${period}`}</span>
                    <span aria-hidden="true">
                      <span className="price-currency">¥</span>{priceNum}
                      <span className="price-period">{period}</span>
                    </span>
                  </span>
                </div>
                {plan.key === 'yearly' && (
                  <p className="text-2xs text-ink-muted mt-1 tabular-nums">
                    约 ¥{Math.round(plan.monthlyPrice)}/月 · 一次支付
                  </p>
                )}
                {plan.key === 'monthly' && (
                  <Badge tone="green" className="mt-1 badge-law5">
                    {priceBenefitMeta.chatMonthly} 次追问 / 月
                  </Badge>
                )}
              </div>
              {/* 律三：权益行距 12px、图标-文字 6px（gap-1.5） */}
              <ul className="space-y-3 mb-6 text-sm text-ink-secondary flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex gap-1.5">
                    <Icon name="check" size={14} className="text-green" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Button
                /* 信息减负批次G2（律二）：三档中只有推荐档（视觉重心，真源 recommended）保留 primary，
                   另两档降描边；底部大 CTA 在另一屏，与本区不并排抢焦 */
                variant={plan.recommended ? 'primary' : 'secondary'}
                fullWidth
                size="lg"
                onClick={() => handleUpgrade(isCurrentPlan ? `续费${plan.name}` : plan.name)}
              >
                {isCurrentPlan ? '续费' : plan.cta}
              </Button>
            </Card>
          )
        })}
      </section>

      {/* ============ 现有会员提示 ============ */}
      {isMember && (
        <p className="text-center text-sm text-ink-muted mt-8" role="note">
          您当前为<strong className="text-green">{activePlan}</strong>
          （有效期至 {meUser.membershipExpireAt}），以下权益已生效。
        </p>
      )}

      {/* ============ 追问加量包 ============ */}
      <section className="mt-12" aria-labelledby="addons-title">
        <h2 className="text-2xl text-center mb-2" id="addons-title">追问加量包</h2>
        {/* 信息减负批次G2（律一）：「演示不扣款」全页只保留底部 CTA 旁一处，此处只说加量包本身 */}
        <p className="text-center text-sm text-ink-muted mb-6">
          当本月 {priceBenefitMeta.chatMonthly} 次 AI 追问用完，可小额叠加；叠加后追问额度立即可用。
        </p>
        <div className="grid gap-4 sm:grid-cols-3">
          {priceAddons.map((addon) => (
            <Card key={addon.id} hoverLift padding="md">
              <div className="flex items-center justify-between mb-2">
                <strong className="text-md">{addon.name}</strong>
                {/* 律二：金额数字 600 + tabular-nums（右对齐由 justify-between 承担） */}
                <span className="text-md text-green font-semibold tabular-nums">¥{addon.price}</span>
              </div>
              <p className="text-xs text-ink-muted mb-3">{addon.note}</p>
              <Button variant="secondary" size="sm" fullWidth onClick={() => handleUpgrade(addon.name)}>
                立即加购
              </Button>
            </Card>
          ))}
        </div>
      </section>

      {/* ============ 常见问题 FAQ ============ */}
      <section className="mt-12" aria-labelledby="faq-title">
        <h2 className="text-2xl text-center mb-4" id="faq-title">购买前常见问题</h2>
        <div className="space-y-3" style={{ maxWidth: 'var(--reading-max)', margin: '0 auto' }}>
          {priceFAQ.map((item) => (
            <details key={item.q} className="paper-card p-4">
              <summary className="cursor-pointer font-semibold text-md">{item.q}</summary>
              <p className="mt-2 text-sm text-ink-secondary">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ============ 主购买引导 CTA ============ */}
      <section className="text-center mt-14 mb-10">
        <Badge tone="gold" className="badge-law5">会员权益</Badge>
        <h2 className="text-3xl mt-3">现在开通，立即解锁完整解读</h2>
        <p className="text-sm text-ink-muted mt-2">
          演示原型，不会真实扣款；开通后会员与追问额度即时生效。
        </p>
        <div className="mt-5">
          <Button size="lg" onClick={() => handleUpgrade('升级会员')} aria-haspopup="dialog">
            升级会员
          </Button>
        </div>
        {/* 信息减负批次G2（律一）：页内免责句删除——全局页脚（UserLayout）已固定同一句；
            「演示不扣款」提示全页仅保留本处一句 */}
      </section>
    </main>
  )
}