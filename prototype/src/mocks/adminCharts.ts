// ============================================================
// 文件作用：管理端排盘管理 mock（所有用户排盘记录 + 详情示意数据）
// 使用方：  src/pages/admin/AdminCharts.tsx
// 对外暴露：adminCharts、adminChartDetails（按盘面 ID 索引的四柱与规则快照示意）
// 纪律：    日柱天干与 adminCharts 的 dayMaster 一致；数据为原型示意，不参与真实排盘
// ============================================================

import type { AdminChartRow } from '../types/chart'

export const adminCharts: AdminChartRow[] = [
  { id: 'demo-001', ownerEmail: 'demo@bazi.local', ownerName: '示例用户', createdAt: '2026-08-15 14:32', rules: { ziShi: 'yezishi', nianJie: 'lichun', yueJie: 'jieqi', trueSolarTime: true }, xiYongShenSchool: '扶抑法', dayMaster: '甲' },
  { id: 'demo-002', ownerEmail: 'demo@bazi.local', ownerName: '示例伙伴', createdAt: '2026-08-17 10:11', rules: { ziShi: 'yezishi', nianJie: 'lichun', yueJie: 'jieqi', trueSolarTime: false }, xiYongShenSchool: '调候法', dayMaster: '乙' },
  { id: 'c-u002-1', ownerEmail: 'lily@hongkong.com', ownerName: 'Lily', createdAt: '2026-08-18 09:21', rules: { ziShi: 'chuantong', nianJie: 'chunjie', yueJie: 'jieqi', trueSolarTime: false }, xiYongShenSchool: '综合派', dayMaster: '丙' },
  { id: 'c-u003-1', ownerEmail: 'kenji@tokyo.jp', ownerName: '健二', createdAt: '2026-08-01 20:11', rules: { ziShi: 'yezishi', nianJie: 'lichun', yueJie: 'jieqi', trueSolarTime: false }, xiYongShenSchool: '扶抑法', dayMaster: '壬' },
  { id: 'c-u005-1', ownerEmail: 'spam@bot.net', ownerName: 'spammer', createdAt: '2026-08-12 01:33', rules: { ziShi: 'yezishi', nianJie: 'lichun', yueJie: 'jieqi', trueSolarTime: false }, xiYongShenSchool: '扶抑法', dayMaster: '庚' },
]

// 单柱示意：干支 + 五行（管理端详情展示用，非真实排盘输出）
export interface DetailPillar {
  label: string        // 柱名：年柱/月柱/日柱/时柱
  stem: string         // 天干
  branch: string       // 地支
  wuxing: string       // 天干五行（示意着色/文字用）
}

// 盘面详情示意：四柱 + 规则快照（原型不接 bazi-core，此处为展示骨架）
export interface AdminChartDetail {
  pillars: DetailPillar[]
  snapshot: {
    engineVersion: string   // 排盘引擎版本示意
    generatedAt: string     // 快照生成时间
    trueSolarOffset: string // 真太阳时校正量示意
  }
}

export const adminChartDetails: Record<string, AdminChartDetail> = {
  'demo-001': {
    pillars: [
      { label: '年柱', stem: '甲', branch: '戌', wuxing: '木' },
      { label: '月柱', stem: '壬', branch: '申', wuxing: '水' },
      { label: '日柱', stem: '甲', branch: '辰', wuxing: '木' },
      { label: '时柱', stem: '庚', branch: '午', wuxing: '金' },
    ],
    snapshot: { engineVersion: 'bazi-core v1.0.3', generatedAt: '2026-08-15 14:32', trueSolarOffset: '+26 分钟（按经度校正）' },
  },
  'demo-002': {
    // 对齐全局统一口径（2026-08-21 拍板）：甲戌年 壬申月 乙亥日 庚辰时；
    // 日主乙木生于申月，与 adminConversations cv-001 对话文案严格一致
    pillars: [
      { label: '年柱', stem: '甲', branch: '戌', wuxing: '木' },
      { label: '月柱', stem: '壬', branch: '申', wuxing: '水' },
      { label: '日柱', stem: '乙', branch: '亥', wuxing: '木' },
      { label: '时柱', stem: '庚', branch: '辰', wuxing: '金' },
    ],
    snapshot: { engineVersion: 'bazi-core v1.0.3', generatedAt: '2026-08-17 10:11', trueSolarOffset: '未启用' },
  },
  'c-u002-1': {
    pillars: [
      { label: '年柱', stem: '丙', branch: '寅', wuxing: '火' },
      { label: '月柱', stem: '甲', branch: '午', wuxing: '木' },
      { label: '日柱', stem: '丙', branch: '戌', wuxing: '火' },
      { label: '时柱', stem: '戊', branch: '子', wuxing: '土' },
    ],
    snapshot: { engineVersion: 'bazi-core v1.0.3', generatedAt: '2026-08-18 09:21', trueSolarOffset: '未启用' },
  },
  'c-u003-1': {
    pillars: [
      { label: '年柱', stem: '丙', branch: '午', wuxing: '火' },
      { label: '月柱', stem: '乙', branch: '未', wuxing: '木' },
      { label: '日柱', stem: '壬', branch: '子', wuxing: '水' },
      { label: '时柱', stem: '庚', branch: '戌', wuxing: '金' },
    ],
    snapshot: { engineVersion: 'bazi-core v1.0.3', generatedAt: '2026-08-01 20:11', trueSolarOffset: '未启用' },
  },
  'c-u005-1': {
    pillars: [
      { label: '年柱', stem: '庚', branch: '子', wuxing: '金' },
      { label: '月柱', stem: '甲', branch: '申', wuxing: '木' },
      { label: '日柱', stem: '庚', branch: '辰', wuxing: '金' },
      { label: '时柱', stem: '丙', branch: '子', wuxing: '火' },
    ],
    snapshot: { engineVersion: 'bazi-core v1.0.3', generatedAt: '2026-08-12 01:33', trueSolarOffset: '未启用' },
  },
}
