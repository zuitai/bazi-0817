// ============================================================
// 文件作用：盘面结果页 mock 真源（四柱 / 五行 / 大运 / 流年 / 喜用神 / 规则快照 / 页面叙事文案）
// 使用方：  src/pages/chart/ChartDetail.tsx
// 对外暴露：mockChart（示例用户盘，公历 1990-06-15 未时 北京 男）、
//           mockChartSecond（示例伙伴盘，公历 1992-10-06 卯时 上海 女）、
//           ChartDetailMock 及其叙事字段类型、tenGodOf / nayinOf 辅助函数
// 说明：    页面上的分析文字（喜用神小结、五行解读、洞察卡、判断依据等）全部随盘读取，
//           禁止页面写死某一日主的分析文字——切换示例伙伴后不能出现「乙木盘显示甲木分析」的自相矛盾；
//           十神由 tenGodOf 按日主推算、纳音由 nayinOf 按 60 甲子纳音表查得，均为原型示意实现；
//           真实工程由 bazi-core 实算
// ============================================================

import type { BaziChart } from '../types/chart'

// ---------- 干支基础速查 ----------
const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸']
const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']
// 五行相生循环：木→火→土→金→水→木
const WUXING_CYCLE = ['木', '火', '土', '金', '水']
const STEM_WUXING_MAP: Record<string, string> = {
  甲: '木', 乙: '木', 丙: '火', 丁: '火', 戊: '土', 己: '土', 庚: '金', 辛: '金', 壬: '水', 癸: '水',
}
const BRANCH_WUXING_MAP: Record<string, string> = {
  子: '水', 丑: '土', 寅: '木', 卯: '木', 辰: '土', 巳: '火', 午: '火', 未: '土',
  申: '金', 酉: '金', 戌: '土', 亥: '水',
}
// 天干阴阳：true = 阳（甲丙戊庚壬），false = 阴（乙丁己辛癸）
function isYangStem(stem: string): boolean {
  return STEMS.indexOf(stem) % 2 === 0
}

/** 天干五行（甲乙木 / 丙丁火 / 戊己土 / 庚辛金 / 壬癸水） */
export function stemWuxing(stem: string): string {
  return STEM_WUXING_MAP[stem] ?? ''
}

/** 地支五行（寅卯木 / 巳午火 / 辰戌丑未土 / 申酉金 / 亥子水） */
export function branchWuxing(branch: string): string {
  return BRANCH_WUXING_MAP[branch] ?? ''
}

/**
 * 十神推算（相对日主天干）：同我=比肩/劫财，我生=食神/伤官，我克=偏财/正财，
 * 克我=七杀/正官，生我=偏印/正印；同性为「偏」，异性为「正」。
 * 原型示意实现，真实工程由 bazi-core 输出。
 */
export function tenGodOf(dayStem: string, targetStem: string): string {
  if (!(dayStem in STEM_WUXING_MAP) || !(targetStem in STEM_WUXING_MAP)) return ''
  if (targetStem === dayStem) return isYangStem(dayStem) === isYangStem(targetStem) ? '比肩' : '劫财'
  const sameYY = isYangStem(dayStem) === isYangStem(targetStem)
  const dayWx = STEM_WUXING_MAP[dayStem]
  const targetWx = STEM_WUXING_MAP[targetStem]
  const idx = WUXING_CYCLE.indexOf(dayWx)
  // 相生循环里 (idx+1)=我生、(idx+4)=生我；相克隔一位：(idx+2)=我克、(idx+3)=克我
  if (WUXING_CYCLE[(idx + 4) % 5] === targetWx) return sameYY ? '偏印' : '正印'
  if (WUXING_CYCLE[(idx + 1) % 5] === targetWx) return sameYY ? '食神' : '伤官'
  if (WUXING_CYCLE[(idx + 2) % 5] === targetWx) return sameYY ? '偏财' : '正财'
  return sameYY ? '七杀' : '正官'
}

// 六十甲子纳音表（每两组干支共用一个纳音，索引 = 干支序 ÷ 2）
const NAYIN_BY_PAIR = [
  '海中金', '炉中火', '大林木', '路旁土', '剑锋金', '山头火', '涧下水', '城头土', '白蜡金', '杨柳木',
  '泉中水', '屋上土', '霹雳火', '松柏木', '长流水', '沙中金', '山下火', '平地木', '壁上土', '金箔金',
  '覆灯火', '天河水', '大驿土', '钗钏金', '桑柘木', '大溪水', '沙中土', '天上火', '石榴木', '大海水',
]

/** 求60甲子序号（0=甲子 … 59=癸亥）：满足 n≡天干序(mod 10) 且 n≡地支序(mod 12) */
function sexagenaryIndex(stem: string, branch: string): number {
  const s = STEMS.indexOf(stem)
  const b = BRANCHES.indexOf(branch)
  for (let n = 0; n < 60; n++) {
    if (n % 10 === s && n % 12 === b) return n
  }
  return 0
}

/** 纳音查表（如 甲子→海中金）；原型示意实现，真实工程由 bazi-core 输出 */
export function nayinOf(stem: string, branch: string): string {
  return NAYIN_BY_PAIR[Math.floor(sexagenaryIndex(stem, branch) / 2)] ?? '—'
}

// ---------- 页面叙事字段类型（随盘读取，禁止页面写死） ----------

/** 判断依据卡（右侧 aside）单条 */
export interface ChartEvidenceItem {
  glyph: string      // 左侧圆形字符（日主字 / 五行字 / 十神字）
  title: string      // 一句话结论
  detail: string     // 具体依据展开
  tag: string        // 归类标签（日主 / 月令 等）
}

/** 结构洞察卡单条 */
export interface ChartInsightItem {
  key: string                    // 渲染 key
  symbol: string                 // 线性图标名（icons.svg symbol id：mountain/scale/sun，glyph 清零后不再存字符）
  tone?: 'red' | 'gold'          // 图标着色（缺省绿色）
  title: string
  text: string
  basis: string                  // 「依据：…」一行
  chapter: string                // 跳转报告章节号
}

/**
 * 盘面结果页消费的完整 mock：BaziChart + 页面叙事字段。
 * 叙事字段必须与本盘的日主/月令/十神自洽。
 */
export type ChartDetailMock = BaziChart & {
  summaryNote: string                       // 四柱卡底部的喜用神小结
  structureRead: string                     // 五行结构的整体解读
  structureStats: { count: number; strengthLabel: string; schoolLabel: string }
  luckMeta: string                          // 大运时间轴导语
  yearLede: string                          // 流年导语
  yearBody: string                          // 流年解读正文
  birthPlace: string                        // 出生地与时区（参数区展示）
  trueSolarNote: string                     // 真太阳时校正说明（参数区展示）
  evidenceItems: ChartEvidenceItem[]        // 判断依据列表
  insightsMain: ChartInsightItem[]          // 两张全宽洞察卡
  insightReminder: ChartInsightItem         // 半宽提醒卡
}

// ---------- 示例用户盘（甲木 · 扶抑派） ----------
export const mockChart: ChartDetailMock = {
  id: 'demo-001',
  ownerName: '示例用户',
  birthDate: '1990-06-15',
  birthTime: '未时 13:00-15:00',
  gender: 'male',
  yearPillar: { stem: '庚', branch: '午', stemWuxing: stemWuxing('庚'), branchWuxing: branchWuxing('午'), hidden: ['丁', '己'], tenGod: tenGodOf('甲', '庚') },
  monthPillar: { stem: '壬', branch: '午', stemWuxing: stemWuxing('壬'), branchWuxing: branchWuxing('午'), hidden: ['丁', '己'], tenGod: tenGodOf('甲', '壬') },
  dayPillar: { stem: '甲', branch: '午', stemWuxing: stemWuxing('甲'), branchWuxing: branchWuxing('午'), hidden: ['丁', '己'], tenGod: '日主' },
  hourPillar: { stem: '辛', branch: '未', stemWuxing: stemWuxing('辛'), branchWuxing: branchWuxing('未'), hidden: ['己', '丁', '乙'], tenGod: tenGodOf('甲', '辛') },
  fiveElements: { wood: 2, fire: 5, earth: 3, metal: 2, water: 1 },
  dayMaster: '甲',
  dayMasterStrength: 'weak',
  xiYongShen: {
    school: 'fuyi',
    favorable: ['水', '木'],
    unfavorable: ['火', '土'],
    method: '扶抑法：日主偏弱，喜印比（水、木）帮身；忌官杀（火、土）克泄。',
  },
  daYun: [
    { decade: 1, startAge: 3, endAge: 12, stem: '癸', branch: '未', summary: '启蒙成长' },
    { decade: 2, startAge: 13, endAge: 22, stem: '甲', branch: '申', summary: '学业起步' },
    { decade: 3, startAge: 23, endAge: 32, stem: '乙', branch: '酉', summary: '事业初立' },
    { decade: 4, startAge: 33, endAge: 42, stem: '丙', branch: '戌', summary: '拓展能力' },
    { decade: 5, startAge: 43, endAge: 52, stem: '丁', branch: '亥', summary: '验证方向' },
    { decade: 6, startAge: 53, endAge: 62, stem: '戊', branch: '子', summary: '稳定复利' },
    { decade: 7, startAge: 63, endAge: 72, stem: '己', branch: '丑', summary: '调整转向' },
    { decade: 8, startAge: 73, endAge: 82, stem: '庚', branch: '寅', summary: '收束成果' },
  ],
  liuNian: [
    { year: 2024, stem: '甲', branch: '辰', summary: '整理' },
    { year: 2025, stem: '乙', branch: '巳', summary: '积累' },
    { year: 2026, stem: '丙', branch: '午', summary: '拓展' },
    { year: 2027, stem: '丁', branch: '未', summary: '提炼' },
    { year: 2028, stem: '戊', branch: '申', summary: '内容' },
    { year: 2029, stem: '己', branch: '酉', summary: '准备' },
  ],
  rules: {
    ziShi: 'yezishi',
    nianJie: 'lichun',
    yueJie: 'jieqi',
    trueSolarTime: true,
  },
  // —— 叙事字段（甲木视角，与上方四柱自洽） ——
  summaryNote: '喜用神流派（扶抑）：日主甲木生于午月，火旺木弱，喜印比（水、木）帮身，忌官杀（火、土）克泄。',
  structureRead: '日主甲木生于午月，火旺泄木；时干辛金正官透出，月干壬水偏印化杀生身，整体平衡偏弱。条形长度呈现结构层次，不是旺衰百分比。',
  structureStats: { count: 2, strengthLabel: '偏弱', schoolLabel: '扶抑' },
  luckMeta: '共 8 步，每步 10 年；当前在第 3 步（23–32 岁，乙酉），喜用神为水木，忌火土。',
  yearLede: '当前大运：乙酉（23–32 岁）；流年丙午（2026）。',
  yearBody: '乙木劫财帮身，酉金正官当令；流年丙火食神透出，主表达与输出。这一段的重点是：把上半年铺开的事收成几个能交付的结果。',
  birthPlace: '北京（GMT+8）',
  trueSolarNote: '已开启 · 校正 -14 分钟',
  evidenceItems: [
    {
      glyph: '甲',
      title: '日主：甲木，生于午月',
      detail: '午月火旺泄木；月干壬水偏印帮身；日支午火伤官得令。',
      tag: '日主 / 月令',
    },
    {
      glyph: '火',
      title: '五行分布：火旺木弱',
      detail: '火 5 分最旺，木 2 分与水 1 分偏弱；土 3 / 金 2 居中。',
      tag: '五行 / 藏干加权',
    },
    {
      glyph: '官',
      title: '十神：正官透出，规则感强',
      detail: '时干辛金正官，月令藏丁火伤官；与偏印同见形成「官印相生」的底子。',
      tag: '十神 / 月令',
    },
    {
      glyph: '运',
      title: '当前大运：乙酉',
      detail: '23–32 岁，劫财帮身 + 正官当令；支撑与约束都在。',
      tag: '大运 / 起运岁数',
    },
  ],
  insightsMain: [
    {
      key: 'strength',
      symbol: 'mountain',
      title: '核心优势',
      text: '印星与比肩同透，吸收与输出平衡：你能把外部信息消化成自己的东西，再用自己的语言讲出来。这是盘里最稳的部分。',
      basis: '依据：月干壬水偏印透出，日坐午火伤官得令。',
      chapter: '03',
    },
    {
      key: 'tension',
      symbol: 'scale',
      tone: 'red',
      title: '反复出现的内在拉扯',
      text: '正官（辛金）与偏印（壬水）贴身，容易在「我应该按规则做」和「我需要先想清楚」之间反复摆荡。知道这一点就能提前安排节奏。',
      basis: '依据：时干辛金正官、月干壬水偏印。',
      chapter: '04',
    },
  ],
  insightReminder: {
    key: 'reminder',
    symbol: 'sun',
    tone: 'gold',
    title: '当前阶段的一条提醒',
    text: '流年丙火食神透出，输出通道打开：把上半年攒的东西写出来，比开新的摊子更划算。',
    basis: '依据：2026 丙午流年，食神当令。',
    chapter: '02',
  },
}

// ---------- 示例伙伴盘（乙木 · 调候派） ----------
// 出生 1992-10-06 卯时（上海）：经 JDN 公式 (JDN+49) mod 60 实算为乙卯日（序 51）；
// 寒露（1992-10-08）之前仍属酉月 → 年柱壬申、月柱己酉不变；
// 时柱按五鼠遁（乙庚日起丙子）得卯时为己卯。
export const mockChartSecond: ChartDetailMock = {
  ...mockChart,
  id: 'demo-002',
  ownerName: '示例伙伴',
  birthDate: '1992-10-06',
  birthTime: '卯时 05:00-07:00',
  gender: 'female',
  yearPillar: { stem: '壬', branch: '申', stemWuxing: stemWuxing('壬'), branchWuxing: branchWuxing('申'), hidden: ['庚', '壬', '戊'], tenGod: tenGodOf('乙', '壬') },
  monthPillar: { stem: '己', branch: '酉', stemWuxing: stemWuxing('己'), branchWuxing: branchWuxing('酉'), hidden: ['辛'], tenGod: tenGodOf('乙', '己') },
  dayPillar: { stem: '乙', branch: '卯', stemWuxing: stemWuxing('乙'), branchWuxing: branchWuxing('卯'), hidden: ['乙'], tenGod: '日主' },
  hourPillar: { stem: '己', branch: '卯', stemWuxing: stemWuxing('己'), branchWuxing: branchWuxing('卯'), hidden: ['乙'], tenGod: tenGodOf('乙', '己') },
  // 八字字面分布：木 3（乙、卯、卯）、金 2（申、酉）、土 2（己、己）、水 1（壬）、火 0（全局无火）
  fiveElements: { wood: 3, fire: 0, earth: 2, metal: 3, water: 2 },
  dayMaster: '乙',
  dayMasterStrength: 'balanced',
  xiYongShen: {
    school: 'tiaohou',
    favorable: ['水', '木'],
    unfavorable: ['火', '土'],
    method: '调候法：生于仲秋，金旺乘令，喜水润局化杀、木帮身抗杀；忌火炎土重。',
  },
  // 大运：壬申阳年女命逆排，从月柱己酉逆排得 戊申→丁未→丙午→乙巳→甲辰→癸卯→壬寅→辛丑；
  // 起运岁数：出生日（10-06）逆数至上一个节气白露（1992-09-07）约 29 天，
  // 按「三日折一年」≈ 9.67 年 → 9 岁 8 个月起运，每步 10 年
  daYun: [
    { decade: 1, startAge: 9, endAge: 18, stem: '戊', branch: '申', summary: '启蒙成长' },
    { decade: 2, startAge: 19, endAge: 28, stem: '丁', branch: '未', summary: '学业起步' },
    { decade: 3, startAge: 29, endAge: 38, stem: '丙', branch: '午', summary: '历练打磨' },
    { decade: 4, startAge: 39, endAge: 48, stem: '乙', branch: '巳', summary: '贵人提携' },
    { decade: 5, startAge: 49, endAge: 58, stem: '甲', branch: '辰', summary: '厚积薄发' },
    { decade: 6, startAge: 59, endAge: 68, stem: '癸', branch: '卯', summary: '深耕专业' },
    { decade: 7, startAge: 69, endAge: 78, stem: '壬', branch: '寅', summary: '稳健守成' },
    { decade: 8, startAge: 79, endAge: 88, stem: '辛', branch: '丑', summary: '含饴弄孙' },
  ],
  // —— 叙事字段（乙木视角，与上方四柱自洽） ——
  summaryNote: '喜用神流派（调候）：日主乙木生于酉月，金旺乘令，喜印比（水、木）化杀帮身；忌火炎土重。',
  structureRead: '日主乙木生于酉月，金旺乘令；年干壬水正印化杀生身，日时两卯比肩通根帮身，月时己土偏财耗身，整体中和。条形长度呈现结构层次，不是旺衰百分比。',
  structureStats: { count: 4, strengthLabel: '中和', schoolLabel: '调候' },
  luckMeta: '共 8 步，每步 10 年；当前在第 3 步（29–38 岁，丙午），喜用神为水木，忌火土。',
  yearLede: '当前大运：丙午（29–38 岁）；流年丙午（2026）。',
  yearBody: '大运丙午与流年丙午并见，火势偏旺，对喜水木的盘面是消耗的一段：节奏放慢、少开新口子，把已有的事收稳更划算。',
  birthPlace: '上海（GMT+8）',
  trueSolarNote: '已开启 · 校正 +6 分钟',
  evidenceItems: [
    {
      glyph: '乙',
      title: '日主：乙木，生于酉月',
      detail: '酉月金旺乘令，七杀当令；年干壬水正印化杀生身。',
      tag: '日主 / 月令',
    },
    {
      glyph: '金',
      title: '五行分布：金旺得令',
      detail: '金 3 分最旺应季，木 3 分坐两卯有根；土 2 分偏财得地，水 1 分通关，火 0 分不现。',
      tag: '五行 / 藏干加权',
    },
    {
      glyph: '印',
      title: '十神：正印透出，化解有力',
      detail: '年干壬水正印泄金生木；日时两卯比肩帮身，杀印相生格局清爽。',
      tag: '十神 / 月令',
    },
    {
      glyph: '运',
      title: '当前大运：丙午',
      detail: '29–38 岁，伤官泄秀但火旺耗身；宜守成不宜冒进。',
      tag: '大运 / 起运岁数',
    },
  ],
  insightsMain: [
    {
      key: 'strength',
      symbol: 'mountain',
      title: '核心优势',
      text: '印星化杀生身：外部压力到了你这里会被转成学习与积累，越是有要求的环境，你反而长得越快。',
      basis: '依据：年干壬水正印透出，坐下申金杀印相生。',
      chapter: '03',
    },
    {
      key: 'tension',
      symbol: 'scale',
      tone: 'red',
      title: '反复出现的内在拉扯',
      text: '七杀当令而财星贴身，容易在「硬扛压力证明自己」和「先顾好眼前收益」之间摇摆；提前定好取舍的边界会轻松很多。',
      basis: '依据：月令酉金七杀，月时己土偏财。',
      chapter: '04',
    },
  ],
  insightReminder: {
    key: 'reminder',
    symbol: 'sun',
    tone: 'gold',
    title: '当前阶段的一条提醒',
    text: '流年丙午与大运丙午叠见，火旺耗身：今年适合收尾与复盘，不适合同时开几条新线。',
    basis: '依据：2026 丙午流年，伤官叠透。',
    chapter: '02',
  },
}
