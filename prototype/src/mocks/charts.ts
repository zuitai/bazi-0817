// ============================================================
// 文件作用：用户命盘清单唯一真源（信息减负律六拍板③；Me 页 4 盘为口径基准）
// 使用方：  当前无直接引用（G1 只建源）；G3/G4/G5 批各页命盘切换器
//           （ChartReport personTabs、ChartChat 会话归属、Me 页 chartList 等）
//           统一改为从本文件 import，消除「2/4/3/0 盘」四种跨页口径
// 对外暴露：ChartEntry（条目类型）、chartList（4 盘清单）、chartCount（派生盘数）
// 口径纪律：① 清单内容与 Me.tsx 现有页面内 chartList 逐字一致（字段、取值全部对齐），
//              G5 批把 Me.tsx 切到本源后渲染不变；
//           ② 演示用户为「林遥」，第一盘严格对齐林遥统一盘
//              （乙木日主 / 申金月令 / 1994-08-17 08:00，见 mocks/report.ts 头注释）；
//           ③ 本文件只存清单事实，阅读进度（read/progress）为示意口径，
//              章节总数以 mocks/report.ts 的 10 章体系为准。
// ============================================================

/** 命盘清单条目：字段与 Me 页现有渲染逐一对齐（dm=日主、mc=月令、read=已读章节比） */
export interface ChartEntry {
  id: string
  name: string
  relation: string
  dm: string
  mc: string
  theme: string
  birth: string
  updated: string
  read: string
  progress: number
  color: 'green' | 'gold' | 'blue' | 'red'
}

/** 命盘清单唯一真源（4 盘，与 Me 页现有清单逐字一致） */
export const chartList: ChartEntry[] = [
  { id: 'lin-yao', name: '林遥', relation: '我的命盘', dm: '乙木', mc: '申金', theme: '事业与节奏', birth: '1994-08-17 08:00', updated: '2026-07-24', read: '6/10', progress: 60, color: 'green' },
  { id: 'mother', name: '陈慧兰', relation: '母亲', dm: '辛金', mc: '卯木', theme: '健康与关系', birth: '1968-03-12 14:20', updated: '2026-07-18', read: '10/10', progress: 100, color: 'gold' },
  { id: 'partner', name: '周砚', relation: '伴侣', dm: '壬水', mc: '巳火', theme: '沟通与共识', birth: '1992-05-06 21:40', updated: '2026-07-11', read: '4/10', progress: 40, color: 'blue' },
  { id: 'client-chen', name: '陈叙', relation: '客户', dm: '辛金', mc: '戌土', theme: '职业选择', birth: '1990-11-02 08:15', updated: '2026-07-08', read: '2/10', progress: 20, color: 'red' },
]

/** 盘数派生导出：各页「已保存 N 份命盘」类文案统一取此值，不再各自写死 */
export const chartCount: number = chartList.length
