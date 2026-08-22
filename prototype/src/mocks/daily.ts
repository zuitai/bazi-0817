// ============================================================
// 文件作用：每日指引 mock + 当日干支/月令/节气派生函数（规则版免费 + AI 增强版会员）
// 使用方：  src/pages/Daily.tsx
// 对外暴露：dailyRule、dailyAI、buildDayContent、toIsoDate、DAY_MASTER_STEM
// 口径：    日主统一为林遥盘（1994-08-17 08:00 杭州 · 乙木日主 · 月令申金，
//           见 docs/决策/2026-08-21-原型第二轮打磨方案与三项拍板.md）。
//           干支以「1994-08-17 = 乙亥日」为锚点按六十甲子日序推算；
//           年柱以立春（近似 2/4）分界，月柱按五虎遁由年干推得；
//           节气位置按平均交节日近似（原型示意精度，非天文实算）。
//           hero / 判断由来 / 事实卡三处展示全部由 buildDayContent 单源派生，
//           保证同屏只有一套干支。
// ============================================================

import { shiShen, GAN_ELEMENT, ZHI_ELEMENT } from './compat'

/** 日主天干（林遥统一盘：乙木），页面与派生函数共用 */
export const DAY_MASTER_STEM = '乙'

export const dailyRule = {
  date: '2026-08-19',
  weekday: '周三',
  dayMaster: '乙',
  todayStem: '乙',
  todayBranch: '丑',
  trend: '平',
  title: '先收束，再推进',
  subtitle: '在节奏的收放中，让努力更有方向。',
  summary: '今日乙丑日，比肩帮身，适合稳住节奏、协作推进；把零散的线索收拢成清晰脉络。',
  items: [
    { label: '适合关注', content: '整理与归纳，把零散的线索收拢成清晰脉络。' },
    { label: '可能的盲点', content: '容易急于推进新计划，忽略收尾与校准的重要性。' },
    { label: '幸运色', content: '黑色、深蓝色、墨绿色' },
    { label: '幸运数字', content: '1、6、8' },
  ],
  disclaimer: '仅供娱乐参考，不构成医疗、投资、法律或婚恋决策依据。',
}

export const dailyAI = {
  locked: true,
  preview: 'AI 增强版将基于今日干支与大运走势，结合你近 7 天的状态标签，生成 300 字左右的定制指引。',
  highlights: [
    '今日比肩帮身 → 适合独立推进与自我表达',
    '结合近 7 天状态 → 今日是「启动 + 验证」的最佳节点',
    'AI 建议：先完成一项关键验证，再决定是否扩展投入',
  ],
  action: '写下正在推进事项的「完成标准」，删去一个与当前目标无关的步骤。这是一项可在今天 10 分钟内完成的微小行动。',
  cta: '解锁会员查看 AI 增强版',
}

// ------------------------------------------------------------------
// 干支与节气派生（纯函数，确定性输出，可重复验证）
// ------------------------------------------------------------------

const GAN = '甲乙丙丁戊己庚辛壬癸'.split('')
const ZHI = '子丑寅卯辰巳午未申酉戌亥'.split('')

/** 六十甲子表（按传统顺序硬编码，避免推导出错）：索引 0 = 甲子 */
const SIXTY: [string, string][] = [
  ['甲', '子'], ['乙', '丑'], ['丙', '寅'], ['丁', '卯'], ['戊', '辰'], ['己', '巳'],
  ['庚', '午'], ['辛', '未'], ['壬', '申'], ['癸', '酉'], ['甲', '戌'], ['乙', '亥'],
  ['丙', '子'], ['丁', '丑'], ['戊', '寅'], ['己', '卯'], ['庚', '辰'], ['辛', '巳'],
  ['壬', '午'], ['癸', '未'], ['甲', '申'], ['乙', '酉'], ['丙', '戌'], ['丁', '亥'],
  ['戊', '子'], ['己', '丑'], ['庚', '寅'], ['辛', '卯'], ['壬', '辰'], ['癸', '巳'],
  ['甲', '午'], ['乙', '未'], ['丙', '申'], ['丁', '酉'], ['戊', '戌'], ['己', '亥'],
  ['庚', '子'], ['辛', '丑'], ['壬', '寅'], ['癸', '卯'], ['甲', '辰'], ['乙', '巳'],
  ['丙', '午'], ['丁', '未'], ['戊', '申'], ['己', '酉'], ['庚', '戌'], ['辛', '亥'],
  ['壬', '子'], ['癸', '丑'], ['甲', '寅'], ['乙', '卯'], ['丙', '辰'], ['丁', '巳'],
  ['戊', '午'], ['己', '未'], ['庚', '申'], ['辛', '酉'], ['壬', '戌'], ['癸', '亥'],
]

/** 补零两位（本地时区安全拼 ISO 日期用） */
const pad2 = (n: number) => String(n).padStart(2, '0')

/**
 * 由 Date 对象拼出本地时区安全的 ISO 日期（YYYY-MM-DD）。
 * 不用 toISOString()——它在西半球时区会把日期偏移一天。
 */
export function toIsoDate(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

/**
 * 由 ISO 日期推算当日干支（六十甲子日序）。
 * 锚点：1994-08-17 = 乙亥日（林遥统一盘的日柱），偏移系数 17 使锚点精确落位；
 * 例如 2026-08-19 → 乙丑日。参数：iso 日期；返回天干地支。
 */
export function dayGanzhi(iso: string): { stem: string; branch: string } {
  const t = new Date(iso + 'T00:00:00')
  const dn = Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 86400000
  const g = SIXTY[(((dn + 17) % 60) + 60) % 60]
  return { stem: g[0], branch: g[1] }
}

/**
 * 推算年柱干支：以立春（近似 2 月 4 日）为界，界前属前一年。
 * 锚点：1984 = 甲子年。参数：iso 日期；返回年干年支。
 */
export function yearGanzhi(iso: string): { stem: string; branch: string } {
  const d = new Date(iso + 'T00:00:00')
  let y = d.getFullYear()
  if (d.getMonth() + 1 < 2 || (d.getMonth() + 1 === 2 && d.getDate() < 4)) y -= 1
  const idx = (((y - 1984) % 60) + 60) % 60
  return { stem: GAN[idx % 10], branch: ZHI[idx % 12] }
}

/** 平均交节日近似表（每月一个节气界，原型示意精度） */
const SOLAR_TERMS: { name: string; month: number; day: number }[] = [
  { name: '小寒', month: 1, day: 6 }, { name: '立春', month: 2, day: 4 },
  { name: '惊蛰', month: 3, day: 6 }, { name: '清明', month: 4, day: 5 },
  { name: '立夏', month: 5, day: 6 }, { name: '芒种', month: 6, day: 6 },
  { name: '小暑', month: 7, day: 7 }, { name: '立秋', month: 8, day: 8 },
  { name: '白露', month: 9, day: 8 }, { name: '寒露', month: 10, day: 8 },
  { name: '立冬', month: 11, day: 7 }, { name: '大雪', month: 12, day: 7 },
]

/** 节气 → 月支 映射（立春起寅月，依此类推） */
const TERM_MONTH_BRANCH: Record<string, string> = {
  立春: '寅', 惊蛰: '卯', 清明: '辰', 立夏: '巳', 芒种: '午', 小暑: '未',
  立秋: '申', 白露: '酉', 寒露: '戌', 立冬: '亥', 大雪: '子', 小寒: '丑',
}

/** 五虎遁：年干 → 正月（寅月）天干在 GAN 中的序号（甲己→丙、乙庚→戊、丙辛→庚、丁壬→壬、戊癸→甲） */
const FIRST_MONTH_STEM: Record<string, number> = {
  甲: 2, 己: 2, 乙: 4, 庚: 4, 丙: 6, 辛: 6, 丁: 8, 壬: 8, 戊: 0, 癸: 0,
}

export interface TermPosition {
  prev: { name: string; date: Date }
  next: { name: string; date: Date }
  /** 距上一节气的天数 */
  daysInto: number
  /** 距下一节气的天数 */
  daysLeft: number
  /** 当前节气内进度 0-1 */
  progress: number
}

/**
 * 求某日所处节气位置：最近一个已过的节气为 prev，下一个为 next。
 * 构造前后各一年的交节日序列，保证跨年也能找到邻居。
 * 参数：iso 日期；返回 prev/next/天数/进度。
 */
export function termPosition(iso: string): TermPosition {
  const d = new Date(iso + 'T00:00:00')
  const y = d.getFullYear()
  const marks: { name: string; date: Date }[] = []
  for (const yy of [y - 1, y, y + 1]) {
    for (const t of SOLAR_TERMS) marks.push({ name: t.name, date: new Date(yy, t.month - 1, t.day) })
  }
  marks.sort((a, b) => a.date.getTime() - b.date.getTime())
  const time = d.getTime()
  let pi = 0
  for (let i = 0; i < marks.length; i++) {
    if (marks[i].date.getTime() <= time) pi = i
  }
  const prev = marks[pi]
  const next = marks[pi + 1]
  const total = next.date.getTime() - prev.date.getTime()
  const into = time - prev.date.getTime()
  return {
    prev,
    next,
    daysInto: Math.round(into / 86400000),
    daysLeft: Math.round((next.date.getTime() - time) / 86400000),
    progress: Math.min(1, Math.max(0, into / total)),
  }
}

/**
 * 推算月柱干支：月支由所处节气决定，月干按五虎遁由年干推得。
 * 验证：1994-08-17（甲戌年）→ 壬申月，与林遥统一盘口径一致。
 * 参数：iso 日期；返回月干月支。
 */
export function monthGanzhi(iso: string): { stem: string; branch: string } {
  const term = termPosition(iso)
  const mBranch = TERM_MONTH_BRANCH[term.prev.name]
  const yg = yearGanzhi(iso)
  const offset = (ZHI.indexOf(mBranch) - ZHI.indexOf('寅') + 12) % 12
  const mStem = GAN[(FIRST_MONTH_STEM[yg.stem] + offset) % 10]
  return { stem: mStem, branch: mBranch }
}

/** 十神 → 方向性释义（用于「这条判断的由来」，一句话讲清十神含义） */
export const SHI_SHEN_HINT: Record<string, string> = {
  比肩: '同我帮扶，适合协作推进、稳住自身节奏。',
  劫财: '同我分力，合作时先分清权责更顺。',
  食神: '我生而出，表达与输出的通道打开。',
  伤官: '才思外露，锋芒处留意语气与分寸。',
  偏财: '我克而得，机会偏好动中取，宜灵活。',
  正财: '克得有度，宜处理实务、结算与收尾。',
  七杀: '克我而急，压力之下宜拆解步骤、逐个击破。',
  正官: '克我有度，规则感强，宜按章推进。',
  偏印: '生我而偏，适合钻研、静思与复盘。',
  正印: '生我有情，利学习、请教与规划。',
}

// ------------------------------------------------------------------
// 每日正文变体池（只承载文案层；干支/月令/节气/十神全部按日动态派生）
// ------------------------------------------------------------------

/** 变体池条目：与干支无关的通用文案，避免与动态派生的事实自相矛盾 */
interface DayPoolItem {
  title: string
  subtitle: string
  focusText: string
  costText: string
  rhythmText: string
  actionText: string
}

const DAY_POOL: DayPoolItem[] = [
  { title: '先收束，再推进', subtitle: '在节奏的收放中，让努力更有方向。', focusText: '整理与归纳，把零散的线索收拢成清晰脉络。', costText: '容易急于推进新计划，忽略收尾与校准。', rhythmText: '气场收敛，宜守成不宜扩张。', actionText: '整理一个正在推进的项目，写下下一步' },
  { title: '慢下来对齐', subtitle: '先确认彼此在同一页，再各自发力。', focusText: '把话说清、把目标对齐，减少返工。', costText: '容易因性子急而忽略对方立场。', rhythmText: '宜沟通对齐，不宜独断。', actionText: '找一个人把本周目标讲一遍' },
  { title: '别急着定案', subtitle: '多留一个选项，让机会自己浮现。', focusText: '保留弹性，重要决定缓一拍再落。', costText: '容易在信息不全时做决定。', rhythmText: '宜流动探索，多收集信息。', actionText: '把一件悬而未决的事列两个备选方案' },
  { title: '适合向外表达', subtitle: '把想法讲出来，比闷头做更有效。', focusText: '沟通、表达、把想法讲给别人听。', costText: '容易把理由只讲给自己，忽略听众。', rhythmText: '宜主动表达，建立连接。', actionText: '把一个想法分享给一线伙伴' },
  { title: '宜守不宜攻', subtitle: '把已有的事做扎实，先稳住盘子。', focusText: '守成、复盘、加固已有的基本盘。', costText: '容易在求稳时错过新机会。', rhythmText: '收敛为主，克制冒进。', actionText: '把手上最要紧的东西备份一遍' },
  { title: '节奏别打架', subtitle: '把各自的节奏说清楚，避免互相踩停。', focusText: '协调与共识，找到都要的节拍。', costText: '容易用「我的标准」去压对方。', rhythmText: '合作前先约定谁在哪步发力。', actionText: '跟伙伴约一个「谁先谁后」的共识' },
  { title: '给灵感留空', subtitle: '留一段不被填满的时间给好点子。', focusText: '留一段空白时间，让想法自己浮上来。', costText: '容易被琐事填满、没时间想大事。', rhythmText: '留白越多，灵感越容易进来。', actionText: '安静半小时，只记不想不评判' },
  { title: '把话说开', subtitle: '把该开的会开了，别让误会发酵。', focusText: '坦诚沟通、把潜台词挑明。', costText: '容易把别扭憋着，变成对抗。', rhythmText: '语气容易偏硬，表达宜柔软。', actionText: '把一句忍着的话，用「我」开头说出来' },
  { title: '先小步验证', subtitle: '小步快跑比一步到大更容易成。', focusText: '小步验证、低成本试错。', costText: '容易想太多，迟迟不动手。', rhythmText: '想法偏多，宜在小步行动中求印证。', actionText: '用最小的一步去验证一个假设' },
  { title: '今日可合作', subtitle: '找人一起，比单打独斗更顺。', focusText: '支撑、合作、把事交给适合的人。', costText: '容易面子作祟，不肯求助。', rhythmText: '宜结伴同行，不宜独自硬扛。', actionText: '把一个活儿分出去一部分' },
  { title: '收收尾巴', subtitle: '把没做完的收尾处理掉，轻装上阵。', focusText: '收尾、归档、清点、把事做完。', costText: '容易开新战场，忽略旧账。', rhythmText: '宜收尾清理，不宜再开新摊子。', actionText: '把一件拖很久的事做个了断' },
  { title: '记得休息', subtitle: '身体在线，状态才会在线。', focusText: '睡眠、饮食、微习惯，把身体基础补齐。', costText: '容易在消耗与恢复之间失衡。', rhythmText: '精力有限，宜补养休息、调好状态。', actionText: '睡前放下手机半小时，看看月亮' },
]

// 幸运色 / 幸运数字示意池（非今日按日序确定性选取）
const LUCKY_COLORS = ['黑色、深蓝色、墨绿色', '白色、银灰色、米白色', '青色、翠绿色、竹青色', '红色、橘橙色、暖棕色', '黄色、驼色、咖啡色']
const LUCKY_NUMBERS = ['1、6、8', '2、7、9', '3、8、5', '4、9、2', '5、0、7']

/** 单日完整展示内容：页面 hero / 事实卡 / 判断由来 / 节律条全部从这里取数 */
export interface DayContent {
  title: string
  subtitle: string
  /** 日主全称，如「乙木」 */
  dayMasterFull: string
  todayStem: string
  todayBranch: string
  /** 月令，如「申金」 */
  monthQi: string
  /** 月柱干支，如「丙申」 */
  monthPillar: string
  termPrev: string
  termNext: string
  termDaysInto: number
  termDaysLeft: number
  /** 当前节气内进度 0-1 */
  termProgress: number
  /** 日干对日主的十神关系 */
  relationGod: string
  focusText: string
  costText: string
  rhythmText: string
  actionText: string
  reasonText: string
  evidence: string[]
  luckyColor: string
  luckyNumber: string
}

/** 安全取模（处理负偏移） */
const mod = (n: number, m: number) => ((n % m) + m) % m

/**
 * 取某日的完整展示内容：今天取 dailyRule 真值文案，其余日期从变体池按
 * 「距今天的偏移」确定性选取；干支/月柱/节气/十神/依据标签一律按日派生，
 * 保证 hero、判断由来、事实卡三处同屏只有一套干支。
 * 参数：iso 日期；返回 DayContent。
 */
export function buildDayContent(iso: string): DayContent {
  const isToday = iso === dailyRule.date
  const gz = dayGanzhi(iso)
  const mg = monthGanzhi(iso)
  const term = termPosition(iso)
  const god = shiShen(DAY_MASTER_STEM, gz.stem)

  // 偏移数 = 相对今天的天数（today = 0），用它选变体，来回切换结果一致
  const offset = Math.round((new Date(iso).getTime() - new Date(dailyRule.date).getTime()) / 86400000)
  const poolIdx = isToday ? 0 : mod(offset + 3, DAY_POOL.length)
  const pool = DAY_POOL[poolIdx]

  const focusText = isToday ? dailyRule.items[0].content : pool.focusText
  const costText = isToday ? dailyRule.items[1].content : pool.costText
  const luckyColor = isToday ? dailyRule.items[2].content : LUCKY_COLORS[poolIdx % LUCKY_COLORS.length]
  const luckyNumber = isToday ? dailyRule.items[3].content : LUCKY_NUMBERS[poolIdx % LUCKY_NUMBERS.length]

  return {
    title: isToday ? dailyRule.title : pool.title,
    subtitle: isToday ? dailyRule.subtitle : pool.subtitle,
    dayMasterFull: DAY_MASTER_STEM + GAN_ELEMENT[DAY_MASTER_STEM],
    todayStem: gz.stem,
    todayBranch: gz.branch,
    monthQi: mg.branch + ZHI_ELEMENT[mg.branch],
    monthPillar: mg.stem + mg.branch,
    termPrev: term.prev.name,
    termNext: term.next.name,
    termDaysInto: term.daysInto,
    termDaysLeft: term.daysLeft,
    termProgress: term.progress,
    relationGod: god,
    focusText,
    costText,
    rhythmText: `${term.prev.name}后 ${term.daysInto} 天、${term.next.name}前 ${term.daysLeft} 天；${pool.rhythmText}`,
    actionText: pool.actionText,
    reasonText: `${gz.stem}${gz.branch}日 · 日干${gz.stem}（${GAN_ELEMENT[gz.stem]}）对日主${DAY_MASTER_STEM}${GAN_ELEMENT[DAY_MASTER_STEM]}为「${god}」——${SHI_SHEN_HINT[god]}`,
    evidence: [`日干 · ${gz.stem}`, `日支 · ${gz.branch}`, `月令 · ${mg.branch}${ZHI_ELEMENT[mg.branch]}`, `日主 · ${DAY_MASTER_STEM}${GAN_ELEMENT[DAY_MASTER_STEM]}`],
    luckyColor,
    luckyNumber,
  }
}
