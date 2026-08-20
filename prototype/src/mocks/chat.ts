// ============================================================
// 文件作用：追问对话 mock（若干轮示例问答）
// 使用方：  src/pages/chart/ChartChat.tsx
// 对外暴露：mockChatHistory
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
    content: '日主甲木生于午月，夏季火旺，木被泄气；年柱庚金克、日支午火泄、时干辛金克，木气来源仅月干壬水一点印星，故判断日主偏弱。',
    timestamp: '14:31',
  },
  {
    role: 'user',
    content: '那我适合做什么行业？',
    timestamp: '14:32',
  },
  {
    role: 'assistant',
    content: '喜用神为水、木，与水木相关的象意行业：教育、文化、传媒、设计、品牌、出版、咨询、水利、物流、航海等。具体选择还要结合大运走势。',
    timestamp: '14:32',
  },
]

export const chatMeta = {
  title: '追问对话',
  quotaText: '本月追问剩余',
  quotaTotal: 30,
  quotaRemaining: 18,
  streamingHint: '思考中…',
}
