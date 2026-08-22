// ============================================================
// 文件作用：管理端内容管理 mock（学习中心文章 / 名人命盘 CRUD + 多语言 Tab）
// 使用方：  src/pages/admin/AdminContent.tsx
// 对外暴露：adminArticles、adminCelebrities
// ============================================================

export const adminArticles = [
  { slug: 'tiangan-dizhi', title: '天干地支基础', category: '入门', status: '已发布', updatedAt: '2026-08-15' },
  { slug: 'shishen', title: '十神快速对照', category: '进阶', status: '已发布', updatedAt: '2026-08-15' },
  { slug: 'wuxing-shengke', title: '五行生克与日主强弱', category: '进阶', status: '已发布', updatedAt: '2026-08-12' },
  { slug: 'dayun', title: '大运推算', category: '实战', status: '草稿', updatedAt: '2026-08-13' },
  { slug: 'xiyongshen', title: '喜用神三派', category: '实战', status: '已发布', updatedAt: '2026-08-14' },
  { slug: 'shensha', title: '常见神煞速查', category: '扩展', status: '已发布', updatedAt: '2026-08-15' },
]

export const adminCelebrities = [
  { slug: 'mao-zedong', name: '毛泽东', verified: true, status: '已发布', updatedAt: '2026-08-12' },
  { slug: 'curie', name: '居里夫人', verified: true, status: '已发布', updatedAt: '2026-08-12' },
  { slug: 'an-zhonggen', name: '安重根', verified: false, status: '待校验', updatedAt: '2026-08-18' },
]
