// ============================================================
// 文件作用：合盘对比 mock（四人命盘数据 + 雷达图维度 + 总评结果 + 极简十神推导）
// 使用方：  src/pages/Compat.tsx；src/mocks/daily.ts（复用 shiShen 与干支五行映射）
// 对外暴露：GAN_ELEMENT、ZHI_ELEMENT、shiShen、compatPeople、compatDimensions、compatResult
// 口径：    林遥使用全局统一盘（甲戌年 壬申月 乙亥日 庚辰时 · 乙木日主 · 月令申金，
//           见 docs/决策/2026-08-21-原型第二轮打磨方案与三项拍板.md）；
//           其余三人四柱为示意数据，但日柱天干与各自日主口径严格对齐，
//           出生日期经六十甲子日序数值验证与日柱自洽
//           （双锚点：2000-01-01=戊午日、1949-10-01=甲子日，交叉印证）。
// ============================================================

/** 天干 → 五行 映射（四柱着色与十神推导共用） */
export const GAN_ELEMENT: Record<string, string> = {
  甲: '木', 乙: '木', 丙: '火', 丁: '火', 戊: '土',
  己: '土', 庚: '金', 辛: '金', 壬: '水', 癸: '水',
}

/** 地支 → 五行 映射（月令展示与四柱着色共用） */
export const ZHI_ELEMENT: Record<string, string> = {
  子: '水', 丑: '土', 寅: '木', 卯: '木', 辰: '土', 巳: '火',
  午: '火', 未: '土', 申: '金', 酉: '金', 戌: '土', 亥: '水',
}

// 阳天干集合（甲丙戊庚壬为阳，其余为阴），用于十神的同性/异性判定
const YANG_STEMS = '甲丙戊庚壬'
// 五行相生环：木→火→土→金→水→木
const PRODUCES: Record<string, string> = { 木: '火', 火: '土', 土: '金', 金: '水', 水: '木' }
// 五行相克环：木→土→水→火→金→木
const CONTROLS: Record<string, string> = { 木: '土', 土: '水', 水: '火', 火: '金', 金: '木' }

/**
 * 极简十神对照：以 me（日主天干）为基准，推导 other 天干与「我」的十神关系。
 * 规则：同我＝比肩/劫财；我生＝食神/伤官；生我＝偏印/正印；我克＝偏财/正财；克我＝七杀/正官。
 * 同性（阳阳/阴阴）取前者，异性取后者。
 * 参数：me 日主天干；other 对方天干。返回十神名（如「正印」）。
 */
export function shiShen(me: string, other: string): string {
  const samePolarity = YANG_STEMS.includes(me) === YANG_STEMS.includes(other)
  const eMe = GAN_ELEMENT[me]
  const eOther = GAN_ELEMENT[other]
  if (eMe === eOther) return samePolarity ? '比肩' : '劫财'
  if (PRODUCES[eMe] === eOther) return samePolarity ? '食神' : '伤官'
  if (PRODUCES[eOther] === eMe) return samePolarity ? '偏印' : '正印'
  if (CONTROLS[eMe] === eOther) return samePolarity ? '偏财' : '正财'
  return samePolarity ? '七杀' : '正官'
}

/** 半柱：一柱的天干 + 地支（五行由映射表现算，不在数据里冗余） */
export interface CompatPillarHalf {
  stem: string
  branch: string
}

/** 合盘人物：四柱 + 五行示意占比 + 展示元信息 */
export interface CompatPerson {
  id: string
  name: string
  /** 关系称谓（我的命盘 / 伴侣 / 家人 / 客户） */
  role: string
  theme: string
  birth: string
  /** 出生地（可选，仅林遥展示） */
  place?: string
  pillars: { year: CompatPillarHalf; month: CompatPillarHalf; day: CompatPillarHalf; hour: CompatPillarHalf }
  /** 五行示意占比（顺序：木 火 土 金 水，合计 100） */
  elements: { e: string; v: number }[]
}

/** 四人合盘数据：每人一套四柱，日柱天干与对外口径的日主一致 */
export const compatPeople: CompatPerson[] = [
  {
    id: 'lin-yao', name: '林遥', role: '我的命盘', theme: '事业与节奏',
    birth: '1994-08-17 08:00', place: '杭州',
    // 全局统一盘：甲戌年 壬申月 乙亥日 庚辰时
    pillars: {
      year: { stem: '甲', branch: '戌' },
      month: { stem: '壬', branch: '申' },
      day: { stem: '乙', branch: '亥' },
      hour: { stem: '庚', branch: '辰' },
    },
    elements: [
      { e: '木', v: 25 }, { e: '火', v: 0 }, { e: '土', v: 25 }, { e: '金', v: 25 }, { e: '水', v: 25 },
    ],
  },
  {
    id: 'partner', name: '周砚', role: '伴侣', theme: '沟通与共识',
    birth: '1992-05-06 21:40',
    // 示意盘：壬申年 乙巳月 壬午日 辛亥时（日主壬水）
    pillars: {
      year: { stem: '壬', branch: '申' },
      month: { stem: '乙', branch: '巳' },
      day: { stem: '壬', branch: '午' },
      hour: { stem: '辛', branch: '亥' },
    },
    elements: [
      { e: '木', v: 12 }, { e: '火', v: 34 }, { e: '土', v: 0 }, { e: '金', v: 22 }, { e: '水', v: 32 },
    ],
  },
  {
    id: 'mother', name: '陈慧兰', role: '家人', theme: '健康与关系',
    // 出生日期经六十甲子日序数值验证（双锚点 2000-01-01=戊午 / 1949-10-01=甲子）：1968-03-12 = 辛巳日
    birth: '1968-03-12 14:20',
    // 示意盘：戊申年 乙卯月 辛巳日 乙未时（日主辛金；
    // 年柱按立春后属戊申，月柱惊蛰后清明前属卯月·五虎遁乙卯，时柱 14:20 未时·五鼠遁乙未）
    pillars: {
      year: { stem: '戊', branch: '申' },
      month: { stem: '乙', branch: '卯' },
      day: { stem: '辛', branch: '巳' },
      hour: { stem: '乙', branch: '未' },
    },
    elements: [
      { e: '木', v: 38 }, { e: '火', v: 12 }, { e: '土', v: 25 }, { e: '金', v: 25 }, { e: '水', v: 0 },
    ],
  },
  {
    id: 'client-chen', name: '陈叙', role: '客户', theme: '职业选择',
    // 出生日期经六十甲子日序数值验证（双锚点同上）：1990-11-02 = 辛未日
    birth: '1990-11-02 08:15',
    // 示意盘：庚午年 丙戌月 辛未日 壬辰时（日主辛金；
    // 年柱立春后属庚午，月柱寒露后立冬前属戌月·五虎遁丙戌，时柱 08:15 辰时·五鼠遁壬辰）
    pillars: {
      year: { stem: '庚', branch: '午' },
      month: { stem: '丙', branch: '戌' },
      day: { stem: '辛', branch: '未' },
      hour: { stem: '壬', branch: '辰' },
    },
    elements: [
      { e: '木', v: 0 }, { e: '火', v: 15 }, { e: '土', v: 40 }, { e: '金', v: 28 }, { e: '水', v: 17 },
    ],
  },
]

// 雷达图维度（满分 100，示意数据）
export const compatDimensions = [
  { label: '性格契合', value: 82 },
  { label: '事业共鸣', value: 76 },
  { label: '感情稳定', value: 71 },
  { label: '财运协同', value: 68 },
  { label: '健康共振', value: 80 },
  { label: '家庭互动', value: 74 },
]

/**
 * 合盘总评结果：分数与等级为示意数据（页面徽标相应标「示例」）。
 * 原 summary / evidence 为从未渲染的孤儿字段，已删除（口径不一致的隐患一并清除）。
 */
export const compatResult = {
  score: 75,
  level: '良好',
  locked: true,
}
