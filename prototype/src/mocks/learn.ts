// ============================================================
// 文件作用：学习中心数据真源（信息减负律六拍板②；10 篇 / 3 专题 / 已读 4 口径）
//           G6 批起同时承载共享交互集合（已读/收藏）与文章正文字典——两页与
//           Me 页全部从本文件单源取数，页面内不再保留重复字面量
// 使用方：  learn/LearnList.tsx、learn/LearnDetail.tsx（直接消费）；
//           Me.tsx（经 LearnList 兼容 re-export 取 learnReadSet）；G2/G5 批接线 learnStats
// 对外暴露：LearnItem（文章类型）、learnArticles（10 篇全文元数据）、
//           learnFavSlugs（初始收藏集合，当前为空）、learnTopicCount（专题数）、
//           learnStats（总篇数/已读数/收藏数等派生统计）、
//           levelLabel（难度→中文）、learnReadSet / learnFavSet（共享交互集合）、
//           toggleRead / toggleFav（集合切换）、learnTopicGroups（三组归档配置）、
//           learnDetails（有完整正文的文章字典，LearnArticleDetail 类型）
// 口径纪律：① learnArticles 为全站唯一清单（含 read/progress 标记），页面只引用不复制；
//           ② 「已读」按 read:true 计（初始 4 篇：天干地支基础、十神快速对照、
//              大运与流年的结构差异、四柱结构总览）；「收藏」初始为空（0 篇）；
//           ③ 专题数 3 对齐三组归档（入门 / 十神 / 排盘规则）；
//           ④ learnDetails 只收录有完整正文的文章（当前 2 篇），其余 8 篇详情页
//              依此走「全文整理中」空态，禁止用摘要冒充正文。
// ============================================================

/** 文章统一元数据结构：与 LearnList/LearnDetail 共用一个来源，避免两处字段打架 */
export interface LearnItem {
  slug: string
  title: string
  cat: string
  level: 'beginner' | 'intermediate' | 'advanced'
  minutes: number
  summary: string
  /** 阅读状态位 - 标 true 表示首次就绪时默认"已读"，作为进度/已读标记的初值；缺省 = 未读 */
  read?: boolean
  /** 阅读进度百分比（0-100）：标了且未到 100 的那篇会作为「继续阅读」卡的目标，由真源推导 */
  progress?: number
}

/** 学习文章唯一真源（10 篇，与 LearnList.tsx 现有清单逐字一致） */
export const learnArticles: LearnItem[] = [
  { slug: 'tiangan-dizhi', title: '天干地支基础', cat: '入门', level: 'beginner', minutes: 8, summary: '十天干与十二地支，五行阴阳与排列规则。', read: true },
  { slug: 'shishen', title: '十神快速对照', cat: '十神', level: 'beginner', minutes: 6, summary: '比肩、劫财、食神、伤官、偏财、正财、七杀、正官、偏印、正印——看一遍就能查到。', read: true },
  { slug: 'wuxing-shengke', title: '五行生克与日主强弱', cat: '五行', level: 'beginner', minutes: 10, summary: '五行相生相克的循环图与日主强弱的判断入口。' },
  // day-master 标了 38% 阅读进度：不再同时标 read（否则「继续阅读 38%」与列表已读✓自相矛盾）
  { slug: 'day-master', title: '八字中的日主是什么', cat: '日主', level: 'intermediate', minutes: 12, summary: '日主只表示分析从哪个天干开始，不等于固定性格；我们如何用它。', progress: 38 },
  { slug: 'yong-shen', title: '喜用神流派：扶抑/调候/综合', cat: '喜用神', level: 'intermediate', minutes: 14, summary: '三种流派的判断起点与差异；为什么我们不在产品里替你定。' },
  { slug: 'luck-pillar', title: '大运与流年的结构差异', cat: '大运', level: 'intermediate', minutes: 9, summary: '大运是大背景，流年是当下事件；不要把两者混为一谈。', read: true },
  { slug: 'true-solar', title: '真太阳时怎么校正时柱', cat: '排盘规则', level: 'advanced', minutes: 11, summary: '为什么同一时刻在长沙与在哈尔滨，时柱可能不一样。' },
  { slug: 'zi-shi-rule', title: '子时换日：夜子时与传统古法', cat: '排盘规则', level: 'advanced', minutes: 8, summary: '23:00-24:00 该算当天还是次日？我们默认是次日。' },
  { slug: 'gan-zhi-pair', title: '60 组干支速记表', cat: '速记', level: 'intermediate', minutes: 5, summary: '六十甲子纳音、五行强弱与组合速查。' },
  { slug: 'pillar-structure', title: '四柱结构总览：怎么排、怎么看', cat: '结构', level: 'intermediate', minutes: 15, summary: '年月日时四柱的层次关系；藏干与十神的展开路径。', read: true },
]

/** 初始收藏清单（slug 集）：原型口径为空——收藏数从其长度派生，页面上点星后由页面态接管 */
export const learnFavSlugs: string[] = []

/** 专题数：对齐 LearnList 三组归档（入门 / 十神 / 排盘规则），G6 批切源后归档配置也搬入本域 */
export const learnTopicCount: number = 3

/**
 * 学习进度派生统计（单一 mock 派生导出）：
 * Home「已读 N / M 篇」、Me 页统计卡等一律引用此对象，不再各自写死数字。
 * 口径：total=总篇数；readCount=初始已读（read:true）；favCount=初始收藏数；
 *       percent=已完成百分比（四舍五入）；readMinutes=已读篇目累计时长。
 */
export const learnStats = {
  total: learnArticles.length,
  readCount: learnArticles.filter((a) => a.read).length,
  favCount: learnFavSlugs.length,
  percent: learnArticles.length === 0 ? 0 : Math.round((learnArticles.filter((a) => a.read).length / learnArticles.length) * 100),
  readMinutes: learnArticles.filter((a) => a.read).reduce((s, a) => s + a.minutes, 0),
}

/** 难度值 → 中文展示名（列表筛选 chip 与详情页导航共用同一映射） */
export function levelLabel(l: LearnItem['level']) {
  return l === 'beginner' ? '入门' : l === 'intermediate' ? '进阶' : '高级'
}

/**
 * 模块级共享的「已读」集合：列表页 / 详情页 / Me 页在路由切换间共用的唯一状态，
 * 初始值由真源 read 标记装载（原型不落库，刷新即回初值）。
 */
export const learnReadSet = new Set<string>(learnArticles.filter((a) => a.read).map((a) => a.slug))

/** 模块级共享的「收藏」集合：初始为 learnFavSlugs（当前空），点星后跨页保留 */
export const learnFavSet = new Set<string>(learnFavSlugs)

/** 切换已读状态（写共享集合；详情页「已读本节」与列表进度条共用此入口） */
export function toggleRead(slug: string) {
  if (learnReadSet.has(slug)) learnReadSet.delete(slug)
  else learnReadSet.add(slug)
}

/** 切换收藏状态：写共享集合并返回"现在是否已收藏"，供调用方决定 toast 文案 */
export function toggleFav(slug: string): boolean {
  const now = !learnFavSet.has(slug)
  if (now) learnFavSet.add(slug)
  else learnFavSet.delete(slug)
  return now
}

/**
 * 列表页三组归档的派生配置（专题数 learnTopicCount = 本数组长度）：
 * 组内按分类过滤；匹配规则必须覆盖全部分类（五行归入门组、大运归排盘规则组），
 * 否则该篇永不渲染但计数却包含它。
 */
export const learnTopicGroups: { key: string; title: string; match: (a: LearnItem) => boolean }[] = [
  { key: '入门', title: '入门 · 从基础概念开始', match: (a) => a.cat === '入门' || a.cat === '五行' },
  { key: '十神', title: '十神 · 把人际关系讲清楚', match: (a) => a.cat === '十神' || a.cat === '日主' || a.cat === '喜用神' },
  { key: '排盘规则', title: '排盘规则 · 让结果可核对', match: (a) => a.cat === '排盘规则' || a.cat === '速记' || a.cat === '结构' || a.cat === '大运' },
]

/** 有完整正文的文章结构：sections=正文章节；basis=判断依据；actions=可以怎么做 */
export interface LearnArticleDetail {
  author: string
  updated: string
  sections: { h: string; p: string[] }[]
  basis: string[]
  actions: { range: string; title: string; p: string }[]
}

/**
 * 文章正文字典：只收录已写完完整正文的文章（当前 2 篇）。
 * 不在本字典的 slug，详情页走「全文整理中」空态——标题/分类/时长等元信息仍以
 * learnArticles 为准，保证摘要不错位；正文段落内 <strong>…</strong> 由详情页解析为 JSX。
 */
export const learnDetails: Record<string, LearnArticleDetail> = {
  'day-master': {
    author: '方法论组',
    updated: '2026-07-12',
    sections: [
      {
        h: '为什么把日主放在第一位',
        p: [
          '八字排盘有四柱——年、月、日、时，每一柱都有一个天干和一个地支，加起来一共八个字。八个字里有六个能反映五行分布：天干四个、地支四个藏干。',
          '在这六个字里，<strong>日柱的天干</strong>被单独拎出来叫「日主」。它是你出生那一天的天干，由公历日期唯一确定。',
          '我们把日主放在分析的第一位，不是因为它决定性格，而是因为——它是一个稳定且可核对的事实：从出生那天起，它就不会再变。',
        ],
      },
      {
        h: '日主 ≠ 性格，但能看出倾向',
        p: [
          '日主是分析的起点，不是结论。',
          '比如日主甲木：甲木生于不同月份，与不同干支组合，会走出完全不同的路。同一颗种子，落在湿土和沙土里，长出来不一样。',
          '因此，我们只用日主去问两件事：<strong>① 你盘里五行分布的重心在哪里</strong>（不是非黑即白，而是结构层次）；<strong>② 当外部环境给压力或支持时，你的盘如何回应</strong>。',
        ],
      },
      {
        h: '如何与日主相处',
        p: [
          '如果你发现自己「明明知道该做但就是不动」——这不一定是个性问题，可能与你的日主强弱有关。',
          '如果你发现自己「想到一个点子立刻就去做，做完又后悔」——同样不一定是个性问题。',
          '判断依据是盘上的其它字，不是单凭日主。',
        ],
      },
    ],
    basis: [
      '判断依据：日柱唯一确定，由公历日期 → 农历 → 干支日序查表得到；不同排盘工具给同一日柱应一致。',
      '日主强弱：综合月令（季节）、得地（地支藏干本气）、得势（同类天干数量）、得气（地支生扶）四项打分。',
    ],
    actions: [
      { range: '今天', title: '写下你出生那天的日干', p: '打开你的命盘详情，把日柱那行的天干抄下来。如果你不确定是哪一天，可以回看出生证明或户口本。' },
      { range: '本周', title: '把日主放进你的待办', p: '挑一件与日主五行一致的事（比如甲木的人可以做一件"生发"的小事），观察你完成它的节奏——是快还是慢。' },
      { range: '本月', title: '把日主讲给一位朋友', p: '不需要讲术语。讲「我做事喜欢先想清楚再动」或「我会先动起来再校正」就够了，看朋友的反应是不是「这不就是你」。' },
    ],
  },
  'tiangan-dizhi': {
    author: '方法论组',
    updated: '2026-06-04',
    sections: [
      {
        h: '天干与地支是什么',
        p: [
          '十天干：甲乙丙丁戊己庚辛壬癸。它们按"五行分阴阳"分成五对：甲乙属木、丙丁属火、戊己属土、庚辛属金、壬癸属水。每对的前者（甲、丙、戊、庚、壬）为阳，后者（乙、丁、己、辛、癸）为阴。',
          '十二地支：子丑寅卯辰巳午未申酉戌亥。它们的五行归属更复杂——不仅有本气，还有藏干。',
        ],
      },
      {
        h: '六十甲子',
        p: [
          '天干与地支按顺序两两配对，从甲子、乙丑……一直排到癸亥，得到 60 组，称为六十甲子。',
          '这 60 组不会重复——它是循环的最小单位。年、月、日、时都用这套循环来记录。',
        ],
      },
    ],
    basis: [
      '天干五行：甲乙木 / 丙丁火 / 戊己土 / 庚辛金 / 壬癸水。',
      '地支五行：寅卯木 / 巳午火 / 辰戌丑未土 / 申酉金 / 亥子水。',
    ],
    actions: [
      { range: '今天', title: '把天干与五行配对表默写一遍', p: '5 分钟，写错了没关系。把它贴在看得见的地方。' },
      { range: '本周', title: '把出生年份拆成干支', p: '查一下「1994 年」的干支是什么（甲戌），感受一下"年柱"是怎么来的。' },
    ],
  },
}
