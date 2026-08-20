// ============================================================
// 文件作用：管理端对话管理 mock（所有用户 AI 对话记录）
// 使用方：  src/pages/admin/AdminConversations.tsx
// 对外暴露：adminConversations
// ============================================================

import type { AdminConversationRow } from '../types/chart'

export const adminConversations: AdminConversationRow[] = [
  { id: 'cv-001', ownerEmail: 'demo@bazi.local', ownerName: '示例用户', startedAt: '2026-08-19 14:30', model: 'deepseek-chat', messageCount: 6, costCents: 24, type: 'chat' },
  { id: 'cv-002', ownerEmail: 'lily@hongkong.com', ownerName: 'Lily', startedAt: '2026-08-19 13:42', model: 'deepseek-chat', messageCount: 1, costCents: 18, type: 'single' },
  { id: 'cv-003', ownerEmail: 'kenji@tokyo.jp', ownerName: '健二', startedAt: '2026-08-19 12:01', model: 'openai-gpt-4o-mini', messageCount: 1, costCents: 8, type: 'single' },
  { id: 'cv-004', ownerEmail: 'minho@seoul.kr', ownerName: '민호', startedAt: '2026-08-19 11:20', model: 'deepseek-chat', messageCount: 12, costCents: 48, type: 'chat' },
  { id: 'cv-005', ownerEmail: 'spam@bot.net', ownerName: 'spammer', startedAt: '2026-08-19 03:11', model: 'deepseek-chat', messageCount: 88, costCents: 320, type: 'chat' },
]
