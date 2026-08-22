// ============================================================
// 文件作用：大运流年 mock（8 步大运 + 12 流年 + 趋势标签）
// 使用方：  src/pages/chart/ChartFortune.tsx
// 对外暴露：fortuneSteps、liunianList
// 口径：    日主为林遥统一盘（乙木）；各步大运小结中的十神按
//           「流年/大运天干 相对 乙木日主」的生克关系标注，与
//           mocks/compat.ts 的 shiShen 推导保持一致。
// 对齐记录（信息减负 G3，2026-08-22）：大运干支以 mocks/report.ts 的
//           正确逆排为准统一——林遥统一盘月柱壬申、阳年女命逆排、约 3 岁起运，
//           8 步为 辛未/庚午/己巳/戊辰/丁卯/丙寅/乙丑/甲子（此前本文件为另一套
//           示意序列，已废弃）；第 3 步己巳（23-32 岁）与 report.ts「现在」章叙事同口径。
// ============================================================

export const fortuneSteps = [
  { decade: 1, startAge: 3, endAge: 12, stem: '辛', branch: '未', label: '辛未', trend: '忌', summary: '七杀偏财同柱，规则感早立，童年宜温和引导。' },
  { decade: 2, startAge: 13, endAge: 22, stem: '庚', branch: '午', label: '庚午', trend: '平', summary: '正官透干、午中食神制杀，学业期贵气与压力并存。' },
  { decade: 3, startAge: 23, endAge: 32, stem: '己', branch: '巳', label: '己巳', trend: '平', summary: '财官并见、历练打磨，责任感与专业能力成形期。' },
  { decade: 4, startAge: 33, endAge: 42, stem: '戊', branch: '辰', label: '戊辰', trend: '平', summary: '正财透干坐库，重心由探索转向积累，整体平顺。' },
  { decade: 5, startAge: 43, endAge: 52, stem: '丁', branch: '卯', label: '丁卯', trend: '吉', summary: '食神坐比肩禄地，输出与表达进入舒展期。' },
  { decade: 6, startAge: 53, endAge: 62, stem: '丙', branch: '寅', label: '丙寅', trend: '吉', summary: '伤官吐秀、寅木强根帮身，产出与影响力双升。' },
  { decade: 7, startAge: 63, endAge: 72, stem: '乙', branch: '丑', label: '乙丑', trend: '平', summary: '比肩帮身、财星藏库，宜稳健守成、细水长流。' },
  { decade: 8, startAge: 73, endAge: 82, stem: '甲', branch: '子', label: '甲子', trend: '吉', summary: '劫财配印、子水生木，晚景安稳有依。' },
]

export const liunianList = [
  { year: 2024, stem: '甲', branch: '辰', trend: '吉' },
  { year: 2025, stem: '乙', branch: '巳', trend: '平' },
  { year: 2026, stem: '丙', branch: '午', trend: '忌' },
  { year: 2027, stem: '丁', branch: '未', trend: '忌' },
  { year: 2028, stem: '戊', branch: '申', trend: '平' },
  { year: 2029, stem: '己', branch: '酉', trend: '平' },
  { year: 2030, stem: '庚', branch: '戌', trend: '忌' },
  { year: 2031, stem: '辛', branch: '亥', trend: '吉' },
  { year: 2032, stem: '壬', branch: '子', trend: '吉' },
  { year: 2033, stem: '癸', branch: '丑', trend: '平' },
  { year: 2034, stem: '甲', branch: '寅', trend: '吉' },
  { year: 2035, stem: '乙', branch: '卯', trend: '吉' },
]
