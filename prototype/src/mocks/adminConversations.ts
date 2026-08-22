// ============================================================
// 文件作用：管理端对话管理 mock（所有用户 AI 对话记录 + 多轮消息示意）
// 使用方：  src/pages/admin/AdminConversations.tsx
// 对外暴露：adminConversations（含 messages 字段的会话数组）、AdminConversationWithMessages 类型
// 纪律：    messages 为代表性节选（messageCount 为全量条数），详情卡标注"节选"；费用口径与 adminAiCost 一致
// ============================================================

import type { AdminConversationRow } from '../types/chart'

// 单条消息示意（管理端详情气泡渲染用）
export interface AdminConversationMessage {
  role: 'user' | 'assistant'
  content: string
}

// 在基础行上补充消息节选
export type AdminConversationWithMessages = AdminConversationRow & {
  messages: AdminConversationMessage[]
}

export const adminConversations: AdminConversationWithMessages[] = [
  {
    id: 'cv-001', ownerEmail: 'demo@bazi.local', ownerName: '示例用户', startedAt: '2026-08-19 14:30',
    model: 'deepseek-chat', messageCount: 6, costCents: 24, type: 'chat',
    messages: [
      { role: 'user', content: '我日主偏弱，事业上适合合作还是独立做事？' },
      { role: 'assistant', content: '从盘面看，你日主乙木生于申月，金气当令而身弱，比劫与印星是助力。事业模式上更适合借助团队与平台……（节选）' },
      { role: 'user', content: '那今年下半年财运如何？' },
      { role: 'assistant', content: '下半年流年财星透出，但被比肩分夺，合作财务需先小人后君子、落字为据。（节选）' },
    ],
  },
  {
    id: 'cv-002', ownerEmail: 'lily@hongkong.com', ownerName: 'Lily', startedAt: '2026-08-19 13:42',
    model: 'deepseek-chat', messageCount: 1, costCents: 18, type: 'single',
    messages: [
      { role: 'assistant', content: '【单次生成·事业章】你的命局食伤生财，适合以专业技能变现；2027 年后转入印运，宜同步深耕资历与口碑……（节选）' },
    ],
  },
  {
    id: 'cv-003', ownerEmail: 'kenji@tokyo.jp', ownerName: '健二', startedAt: '2026-08-19 12:01',
    model: 'openai-gpt-4o-mini', messageCount: 1, costCents: 8, type: 'single',
    messages: [
      { role: 'assistant', content: '【単次生成・性格章】日主壬水生于未月，外柔内刚……（節選，日文输出已按 locale 渲染）' },
    ],
  },
  {
    id: 'cv-004', ownerEmail: 'minho@seoul.kr', ownerName: '민호', startedAt: '2026-08-19 11:20',
    model: 'deepseek-chat', messageCount: 12, costCents: 48, type: 'chat',
    messages: [
      { role: 'user', content: '大运换运的年份前后会有明显变化吗？' },
      { role: 'assistant', content: '换运前后一至两年常有环境与心态的过渡信号，具体强度看新旧大运与原局的刑冲合害……（节选）' },
      { role: 'user', content: '帮我看看下一步大运。' },
      { role: 'assistant', content: '你下一步大运天干透出正官，地支与月令半合，整体偏向稳定上升……（节选）' },
    ],
  },
  {
    id: 'cv-005', ownerEmail: 'spam@bot.net', ownerName: 'spammer', startedAt: '2026-08-19 03:11',
    model: 'deepseek-chat', messageCount: 88, costCents: 320, type: 'chat',
    messages: [
      { role: 'user', content: 'test' },
      { role: 'assistant', content: '请提供你想了解的具体问题或盘面信息。' },
      { role: 'user', content: 'test test test' },
      { role: 'assistant', content: '检测到重复输入，该会话已被风控标记并限流。' },
    ],
  },
]
