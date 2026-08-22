// ============================================================
// 文件作用：运势日历 mock（月视图每日趋势：吉/平/忌 + 非当月补格）
// 使用方：  src/pages/Calendar.tsx
// 对外暴露：calendarMonth（2026-08 示意月，30 天趋势 + 干支）、
//           calendarPaddingBefore / calendarPaddingAfter（月视图首尾邻居月补格）、calendarMeta
// 口径：    【示意排布】固定 30 天、干支顺序为演示编排，不对齐真实历法
//           （2026 年 8 月实为 31 天）；真实工程由 bazi-core 按日实算替换。
//           补格同样为示意（不对齐真实星期位），仅用于呈现「非当月弱化」分层
// 注：日历的「AI 深度解读」属会员内容，mock 中以锁标识区分
// ============================================================

export interface DayTrend {
  day: number
  stem: string
  branch: string
  trend: '吉' | '平' | '忌'
  hint: string       // 一句话趋势说明
}

/** 月视图非当月补格：只含日期数字（邻居月首尾日），无干支/趋势等术语标签，渲染时整体弱化 */
export interface CalendarPadding {
  day: number        // 日期数字（如 7 月 29 日的 29）
  label: string      // 完整日期描述（如「7月29日」），供无障碍 label 区分同数字的跨月日期
}

export const calendarMonth: DayTrend[] = [
  { day: 1, stem: '甲', branch: '申', trend: '吉', hint: '比肩帮身，状态回升。' },
  { day: 2, stem: '乙', branch: '酉', trend: '平', hint: '平稳日，常规节奏。' },
  { day: 3, stem: '丙', branch: '戌', trend: '忌', hint: '财星当令，注意支出。' },
  { day: 4, stem: '丁', branch: '亥', trend: '吉', hint: '亥水为印，思绪清晰。' },
  { day: 5, stem: '戊', branch: '子', trend: '平', hint: '财印相克，宜静不宜动。' },
  { day: 6, stem: '己', branch: '丑', trend: '忌', hint: '财库入库，保守为宜。' },
  { day: 7, stem: '庚', branch: '寅', trend: '平', hint: '七杀透干，竞争压力。' },
  { day: 8, stem: '辛', branch: '卯', trend: '吉', hint: '正财坐卯木，利于创作。' },
  { day: 9, stem: '壬', branch: '辰', trend: '吉', hint: '偏印透干，学习日。' },
  { day: 10, stem: '癸', branch: '巳', trend: '平', hint: '巳火泄气，注意休息。' },
  { day: 11, stem: '甲', branch: '午', trend: '忌', hint: '午火旺，木气受泄。' },
  { day: 12, stem: '乙', branch: '未', trend: '平', hint: '平稳过渡。' },
  { day: 13, stem: '丙', branch: '申', trend: '平', hint: '财星与七杀混杂。' },
  { day: 14, stem: '丁', branch: '酉', trend: '忌', hint: '七杀当令，压力日。' },
  { day: 15, stem: '戊', branch: '戌', trend: '忌', hint: '财库闭塞，宜静守。' },
  { day: 16, stem: '己', branch: '亥', trend: '吉', hint: '亥水润局，转机出现。' },
  { day: 17, stem: '庚', branch: '子', trend: '平', hint: '七杀坐印，节奏可控。' },
  { day: 18, stem: '辛', branch: '丑', trend: '忌', hint: '财库入库，注意现金流。' },
  { day: 19, stem: '壬', branch: '寅', trend: '吉', hint: '印星帮身，思路活跃。' },
  { day: 20, stem: '癸', branch: '卯', trend: '吉', hint: '食神得用，表达清晰。' },
  { day: 21, stem: '甲', branch: '辰', trend: '平', hint: '比肩坐水库，中性日。' },
  { day: 22, stem: '乙', branch: '巳', trend: '忌', hint: '泄气加重，注意健康。' },
  { day: 23, stem: '丙', branch: '午', trend: '忌', hint: '财星过旺，控制消费。' },
  { day: 24, stem: '丁', branch: '未', trend: '忌', hint: '火土混杂，节奏放慢。' },
  { day: 25, stem: '戊', branch: '申', trend: '平', hint: '财星坐七杀，谈判日。' },
  { day: 26, stem: '己', branch: '酉', trend: '平', hint: '财星坐酉金，合作日。' },
  { day: 27, stem: '庚', branch: '戌', trend: '忌', hint: '七杀入库，避免争执。' },
  { day: 28, stem: '辛', branch: '亥', trend: '吉', hint: '正财坐印，理财日。' },
  { day: 29, stem: '壬', branch: '子', trend: '吉', hint: '偏印帮身，灵感日。' },
  { day: 30, stem: '癸', branch: '丑', trend: '平', hint: '收束日，宜总结。' },
]

// —— 月视图非当月补格（示意排布，与 calendarMonth 拼成 5 整行 = 35 格）——
// 头部 3 格（上月尾部）+ 当月 30 格 + 尾部 2 格（下月头部）；
// 只给日期数字，不给干支/趋势（主智能体批次 F4 追加规格），真实工程随月历一并实算
export const calendarPaddingBefore: CalendarPadding[] = [
  { day: 29, label: '7月29日' },
  { day: 30, label: '7月30日' },
  { day: 31, label: '7月31日' },
]

export const calendarPaddingAfter: CalendarPadding[] = [
  { day: 1, label: '9月1日' },
  { day: 2, label: '9月2日' },
]

export const calendarMeta = {
  month: '2026-08',
  school: '扶抑法',
  weekView: '周视图',
  monthView: '月视图',
  yearView: '年视图',
  aiUnlock: 'AI 深度解读（会员）',
}
