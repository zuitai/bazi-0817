// ============================================================
// 文件作用：会员定价页 mock 真源 —— 价格方案 / 权益 / 加量包 / 购买前常见问答
// 使用方：  src/pages/pricing/Pricing.tsx
// 对外暴露：pricePlans、priceAddons、priceFAQ、priceBenefitMeta、PricingPlan、PriceAddon
// 纪律：    金额、包含次数等所有数字集中在此一份真源；页面只读它，禁止散硬编码。
//           权益口径对齐既有数据：meorders 月度 39 元 / meQuotaMeta 每月 20 次追问 /
//           Home「完整报告付费内容 + PDF 导出 + 每月 20 次追问」、ChartChat 加量包。
// ============================================================

// 权益口径的通用文案（避免各方案重复写字面量；免责/边界：不承诺效果、不用绝对化）
export const priceBenefitMeta = {
  // 免费 vs 付费：用中性词「解锁完整报告的付费内容」，避免承诺性表述
  freeReport: '解锁完整报告的付费内容',
  pdfExport: 'PDF 离线导出',
  chatMonthly: 20, // 每月追问次数（对齐 meQuotaMeta.total=20）
  addonBase: 10,   // 加量包每次追加的「追问次数」基准
}

// 单个价格方案条目类型
export interface PricingPlan {
  key: 'free' | 'monthly' | 'yearly'
  name: string            // 方案名（对齐 me.ts 的 free/monthly/yearly）
  monthlyPrice: number     // 折算到每月价格（元/月），free=0
  yearlyPrice: number      // 每年价格（元/年），仅年度使用
  features: string[]       // 核心权益
  cta: string              // CTA 文案
  recommended?: boolean    // 是否「推荐」高亮
}

/**
 * 定价真源：
 *  免费 = ¥0（排盘 + 试读摘要与第一章）；
 *  月度 = ¥39/月（对齐 meorders.ts 订单 amount:39）；
 *  年度 = ¥328/年，约 ¥27.3/月（折价，含每月追问额度）。
 * 数字冻结在此，页面展示与对比均引用 pricePlans。
 */
export const pricePlans: PricingPlan[] = [
  {
    key: 'free',
    name: '免费',
    monthlyPrice: 0,
    yearlyPrice: 0,
    features: [
      '排盘与四柱结构解析',
      '试读摘要与第一章内容',
      '每日指引基础版',
      '我的空间与历史排盘',
    ],
    cta: '免费开始',
    recommended: false,
  },
  {
    key: 'monthly',
    name: '月度会员',
    monthlyPrice: 39,
    yearlyPrice: 0,
    features: [
      priceBenefitMeta.freeReport,
      priceBenefitMeta.pdfExport,
      '每月 × 20 次 AI 追问',
      '大运流年与章节报告',
    ],
    cta: '开通月度会员',
    recommended: false,
  },
  {
    key: 'yearly',
    name: '年度会员',
    monthlyPrice: 27.3, // 折算到每月（328/12），展示约 ¥27
    yearlyPrice: 328,
    features: [
      '包含月度会员全部权益',
      '比月度连购 12 个月省约 3 个月',
      '年度报告专属回顾视图',
      '优先体验新功能',
    ],
    cta: '开通年度会员',
    recommended: true,
  },
]

// 追问加量包：小额叠加项（次数 / 价格真源集中于此；可循环项便宜、不可循环项略贵）
export interface PriceAddon {
  id: string
  name: string      // 加量包名
  times: number      // 追加追问次数
  price: number      // 价格（元）
  note: string       // 一句说明
}

export const priceAddons: PriceAddon[] = [
  { id: 'add-10', name: '+10 次追问', times: 10, price: 9, note: '适合本月额度提前用完时应急，实时到账。' },
  { id: 'add-20', name: '+20 次追问', times: 20, price: 16, note: '比单次逐次购买更省，适合高频追问。' },
  { id: 'add-50', name: '+50 次追问', times: 50, price: 36, note: '为深度复盘与多盘对比准备的长效包。' },
]

// 购买前常见问答（免费能看到什么 / 多久到账 / 怎么取消 / 隐私）
export interface PricingFaq {
  q: string
  a: string
}

export const priceFAQ: PricingFaq[] = [
  {
    q: '免费能看什么？',
    a: '免费账户可完成排盘、四柱结构解析，以及报告试读摘要与第一章。完整报告的付费内容、PDF 导出与每月 AI 追问属于会员权益。',
  },
  {
    q: '开通会员多久到账？',
    a: '支付成功后会员状态即时生效，追问额度同步到账。演示原型不会真实扣款，仅做交互展示。',
  },
  {
    q: '怎么取消续费？',
    a: '在「我的空间 → 设置与隐私」的订阅管理可随时关闭自动续费，关闭后本期到期即止，不影响当前已生效权益。',
  },
  {
    q: '我的出生信息会被如何使用？',
    a: '排盘在你的浏览器本地完成，出生信息不经过服务器存储；我们不会将你的个人信息用于命理以外的用途。',
  },
]