// ============================================================
// 文件作用：追问对话 mock（若干轮示例问答 + 额度单一真源）
// 使用方：  src/pages/chart/ChartChat.tsx（chatMeta）；mockChatHistory 暂无消费方，保留作示例数据
// 对外暴露：mockChatHistory、chatMeta
// 口径纪律：额度严格对齐 docs/决策/2026-08-21-原型第二轮打磨方案与三项拍板.md——
//           总 20 次 / 已用 2 次 / 剩 18 次（对齐 mocks/meorders.ts meQuotaMeta）；
//           示例问答内容按「林遥统一盘」（乙木日主 · 月令申金）表述
// ============================================================

import type { ChatMessage } from '../types/chart'

export const mockChatHistory: ChatMessage[] = [
  {
    role: 'assistant',
    content: '我是这份盘面的解读助手，可以针对干支、十神、五行、大运、流年等结构提问。',
    timestamp: '14:30',
  },
  {
    role: 'user',
    content: '为什么日主偏弱？',
    timestamp: '14:31',
  },
  {
    role: 'assistant',
    content: '日主乙木生于申月，金旺乘令、正官当权，木气受克；年干甲木劫财帮身有限，全靠日支亥水、月干壬水两处正印化官生身，故判断为身弱有印、官印相生。',
    timestamp: '14:31',
  },
  {
    role: 'user',
    content: '那我适合做什么行业？',
    timestamp: '14:32',
  },
  {
    role: 'assistant',
    content: '喜用神为水、木，与水木相关的象意行业：教育、文化、传媒、设计、品牌、出版、咨询、水利、物流等。具体选择还要结合大运走势。',
    timestamp: '14:32',
  },
]

// 追问额度单一真源：页面所有额度显示都从这里取，禁止页面内散硬编码数字。
// quotaUsed 由总数减剩余反推（没有独立 used 字段），保证「已用 + 剩余 = 总数」恒成立；
// 数值对齐全局口径：总 20 / 已用 2 / 剩 18（meorders meQuotaMeta 同源）。
export const chatMeta = {
  title: '追问对话',
  quotaText: '本月追问剩余',
  quotaTotal: 20,
  quotaRemaining: 18,
  quotaUsed: 20 - 18, // 已用 = 总数 - 剩余，单一推导口（当前 = 2）
  resetText: '2026-08-01 重置',
  quotaNote: '本月 1 日重置 · 年度会员每月 20 次 · 累计追问 63 次',
  streamingHint: '思考中…',
}
