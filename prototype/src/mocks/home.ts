// ============================================================
// 文件作用：首页 mock（功能介绍 6 卡 + 名人/学习入口 + CTA 文案）
// 使用方：  src/pages/Home.tsx
// 对外暴露：homeFeatures、homeCelebrities、homeArticles、homeCTAs
// ============================================================

export const homeFeatures = [
  {
    icon: '四',
    title: '标准八字排盘',
    desc: '四柱 / 十神 / 五行 / 藏干 / 纳音 / 大运 8 步 / 流年；子时换日、年界、月界、真太阳时均可配置；每个盘面记录完整规则快照，可核对。',
  },
  {
    icon: '解',
    title: 'AI 分章解读',
    desc: '围绕命盘输出性格 / 事业 / 财运 / 感情 / 健康等章节，每段结论附「依据卡片」指回具体干支事实，可逐条核对。',
  },
  {
    icon: '问',
    title: '追问对话',
    desc: '针对盘面继续追问（WebSocket 流式），月度额度管理；断线自动重连。',
  },
  {
    icon: '运',
    title: '大运流年 + 日历',
    desc: '按喜用神流派（扶抑 / 调候 / 综合）评估每日 / 每月 / 每年运势趋势，可针对某段请求 AI 分析。',
  },
  {
    icon: '合',
    title: '合盘对比',
    desc: '双方八字结构对照 + AI 契合度分析；契合度雷达图直观呈现。',
  },
  {
    icon: '学',
    title: '学习中心 + 名人命盘',
    desc: '八字入门文章与练习；公开名人的盘面展示（四柱由引擎实算，出生时刻标注「据史料推定」）。',
  },
]

// 名人入口卡片（用首页 hero 旁的快捷入口）
export const homeCelebrities = [
  { slug: 'mao-zedong', name: '毛泽东', date: '1893-12-26' },
  { slug: 'curie', name: '居里夫人', date: '1867-11-07' },
  { slug: 'aang-sang', name: '安重根', date: '1879-09-02' },
]

// 学习中心入口卡片
export const homeArticles = [
  { slug: 'tiangan-dizhi', title: '天干地支基础', readMinutes: 8 },
  { slug: 'shishen', title: '十神快速对照', readMinutes: 6 },
  { slug: 'wuxing-shengke', title: '五行生克与日主强弱', readMinutes: 10 },
]

// CTA 文案
export const homeCTAs = {
  heroTitle: '把八字读懂，给人生一个参考',
  heroSub: '排盘可核对、解读可追问、运势可追踪；五语言，全球访问；订阅制定价，AI 内容全付费。',
  primaryCTA: '免费创建我的命盘',
  secondaryCTA: '了解会员权益',
}
