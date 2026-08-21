// ============================================================
// 文件作用：AI 分章报告 mock（性格/事业/财运/感情/健康 章节 + 依据卡片）
// 使用方：  src/pages/chart/ChartReport.tsx
// 对外暴露：reportSections（每章含摘要 + 依据 + 是否会员解锁）
// ============================================================

export interface ReportSection {
  id: string
  title: string
  icon: string
  summary: string         // 试读摘要（免费可见）
  evidence: string[]      // 依据卡片（指回具体干支事实）
  locked: boolean         // 会员锁
  fullPreview: string     // 完整正文预览（锁后展示一部分，未锁时仅作为骨架示意）
}

export const reportSections: ReportSection[] = [
  {
    id: 'personality',
    title: '性格特质',
    icon: '性',
    summary: '甲木日主生于午月，木气衰而火旺；性格外柔内刚，善于表达，但内在需水木滋养方显从容。',
    evidence: [
      '日主甲木（年柱庚午、月柱壬午、日柱甲午、时柱辛未）：木气受火泄、土耗，印比（水、木）偏弱。',
      '时柱辛未：正财透出，做事有务实倾向。',
    ],
    locked: true,
    fullPreview: '甲木日主本性为参天大木…（会员解锁查看完整 800 字解读）',
  },
  {
    id: 'career',
    title: '事业方向',
    icon: '业',
    summary: '喜用神为水、木，与文化、教育、设计、品牌类行业相合；忌火、土过重行业的内卷消耗。',
    evidence: [
      '扶抑法结论：日主偏弱，喜印比（水、木）帮身。',
      '大运第 3 步（23-32 岁）乙酉：乙木帮身、文昌透出，利于深造与专业积累。',
    ],
    locked: true,
    fullPreview: '事业起步期（22-30 岁）宜稳不宜急…',
  },
  {
    id: 'wealth',
    title: '财运结构',
    icon: '财',
    summary: '正财为主、偏财为辅；财运节奏与大运走势绑定，乙酉大运（23-32 岁）为正财稳定期。',
    evidence: [
      '时柱辛未：正财透干、坐未土。',
      '流年 2025 乙巳：乙木帮身、巳火为偏财之年，求财有动象。',
    ],
    locked: true,
    fullPreview: '正财求稳、偏财求势…',
  },
  {
    id: 'relationship',
    title: '感情缘分',
    icon: '情',
    summary: '男命以正财为妻星；时柱辛未正财得位，感情节奏与事业节奏正相关。',
    evidence: [
      '男命 + 正财透时柱：配偶与「工作场景」关联度高。',
      '大运第 4 步（33-42 岁）丙戌：戌土为财库，利于家庭稳定。',
    ],
    locked: true,
    fullPreview: '正财得位、晚年入库…',
  },
  {
    id: 'health',
    title: '健康关注',
    icon: '健',
    summary: '火旺而木弱，注意心血管与情绪调节；建议补水元素（北方、黑色、深色饮食起居）平衡。',
    evidence: [
      '五行分布火 5 / 土 3 / 木 2 / 金 2 / 水 1：火土过旺、木水不足。',
      '喜用神补水、木：日常起居可作调节参考（仅供娱乐）。',
    ],
    locked: true,
    fullPreview: '火旺主心，木弱主肝…',
  },
]

// 报告整体状态
export const reportMeta = {
  title: '示例盘 · AI 分章报告',
  generatedAt: '2026-08-19 14:30',
  language: '简体中文',
  model: 'deepseek-chat (主)',
  disclaimer: '所有命理内容仅供娱乐参考，不构成医疗、投资、法律或婚恋决策建议。',
}
