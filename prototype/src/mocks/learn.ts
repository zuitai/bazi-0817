// ============================================================
// 文件作用：学习中心 mock（文章列表 + 详情）
// 使用方：  src/pages/learn/LearnList.tsx / LearnDetail.tsx
// 对外暴露：learnArticles
// ============================================================

import type { LearnArticle } from '../types/chart'

export const learnArticles: LearnArticle[] = [
  {
    slug: 'tiangan-dizhi',
    title: '天干地支基础：从十个天干开始',
    category: '入门',
    excerpt: '天干十个、地支十二个；天干表阴阳五行之气，地支藏月份与节律。',
    bodyPreview:
      '天干甲乙丙丁戊己庚辛壬癸，对应木火土金水的阴阳两面…（会员解锁查看完整 1800 字入门与图示）',
    readMinutes: 8,
    publishedAt: '2026-08-10',
  },
  {
    slug: 'shishen',
    title: '十神快速对照：日主与他干的关系',
    category: '进阶',
    excerpt: '以日干为我，他干按五行生克关系分为十神：比肩、劫财、食神、伤官、偏财、正财、七杀、正官、偏印、正印。',
    bodyPreview:
      '同我者为比劫（比肩 = 阴阳相同、劫财 = 阴阳相反）…（会员解锁查看完整对照表与示例）',
    readMinutes: 6,
    publishedAt: '2026-08-10',
  },
  {
    slug: 'wuxing-shengke',
    title: '五行生克与日主强弱',
    category: '进阶',
    excerpt: '木火土金水相生相克；日主强弱由月令、印比、克泄耗综合判断。',
    bodyPreview:
      '相生：木生火、火生土、土生金、金生水、水生木…（会员解锁查看完整强弱评分模型）',
    readMinutes: 10,
    publishedAt: '2026-08-12',
  },
  {
    slug: 'dayun',
    title: '大运推算：从月柱到十年一步',
    category: '实战',
    excerpt: '大运由月柱顺逆推导，男命阳年顺、阴年逆；每步十年。',
    bodyPreview:
      '起运岁数 = 出生日到下一个节气（或上一个节气）的天数 ÷ 3…',
    readMinutes: 12,
    publishedAt: '2026-08-13',
  },
  {
    slug: 'xiyongshen',
    title: '喜用神三派：扶抑 / 调候 / 综合',
    category: '实战',
    excerpt: '扶抑看日主强弱、调候看出生月令、综合兼顾；不同流派可能给出不同结论。',
    bodyPreview:
      '扶抑派结论：日主偏弱，喜印比…（会员解锁查看完整三派对比与案例）',
    readMinutes: 14,
    publishedAt: '2026-08-14',
  },
  {
    slug: 'shensha',
    title: '常见神煞速查（仅作参考）',
    category: '扩展',
    excerpt: '神煞为古法附会，现代八字以结构为主、神煞为辅；列作参考、不作主断。',
    bodyPreview:
      '天乙贵人、太极贵人、文昌、驿马、桃花、华盖…',
    readMinutes: 9,
    publishedAt: '2026-08-15',
  },
]
