// ============================================================
// 文件作用：大运流年 mock（8 步大运 + 12 流年 + 趋势标签）
// 使用方：  src/pages/chart/ChartFortune.tsx
// 对外暴露：fortuneSteps、liunianList
// 口径：    日主为林遥统一盘（乙木）；各步大运小结中的十神按
//           「流年/大运天干 相对 乙木日主」的生克关系标注，与
//           mocks/compat.ts 的 shiShen 推导保持一致。
// ============================================================

export const fortuneSteps = [
  { decade: 1, startAge: 3, endAge: 12, stem: '癸', branch: '未', label: '癸未', trend: '吉', summary: '印星帮身，学龄前启蒙期。' },
  { decade: 2, startAge: 13, endAge: 22, stem: '甲', branch: '申', label: '甲申', trend: '平', summary: '劫财透干、初运自立。' },
  { decade: 3, startAge: 23, endAge: 32, stem: '乙', branch: '酉', label: '乙酉', trend: '吉', summary: '乙木帮身、文昌透出，利于深造与事业起步。' },
  { decade: 4, startAge: 33, endAge: 42, stem: '丙', branch: '戌', label: '丙戌', trend: '忌', summary: '伤官透干，才华外露但易顶撞；戌土财星归库，宜守不宜攻。' },
  { decade: 5, startAge: 43, endAge: 52, stem: '丁', branch: '亥', label: '丁亥', trend: '吉', summary: '亥水为强根，水木帮身，运势回升。' },
  { decade: 6, startAge: 53, endAge: 62, stem: '戊', branch: '子', label: '戊子', trend: '平', summary: '子水为印，戊土财星混杂，宜稳理财。' },
  { decade: 7, startAge: 63, endAge: 72, stem: '己', branch: '丑', label: '己丑', trend: '忌', summary: '财星当令，注意健康与支出节奏。' },
  { decade: 8, startAge: 73, endAge: 82, stem: '庚', branch: '寅', label: '庚寅', trend: '平', summary: '庚金正官、寅木帮身，晚运尚可。' },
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
