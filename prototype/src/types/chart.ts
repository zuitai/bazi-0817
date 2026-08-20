// ============================================================
// 文件作用：项目内通用类型（盘面 JSON 简化版、用户、对话等 mock 数据结构）
// 使用方：  src/mocks/* 与各页面组件
// 对外暴露：BaziChart、User、Conversation 等类型
// ============================================================

// 四柱干支（天干 + 地支）
export interface Pillar {
  stem: string       // 天干：甲乙丙丁戊己庚辛壬癸
  branch: string     // 地支：子丑寅卯辰巳午未申酉戌亥
  stemWuxing?: string    // 天干五行：木/火/土/金/水
  branchWuxing?: string  // 地支五行：木/火/土/金/水
  hidden: string[]   // 藏干
  tenGod: string     // 十神：比肩/劫财/食神/伤官/偏财/正财/七杀/正官/偏印/正印
}

// 五行分布（按字数统计）
export interface FiveElements {
  wood: number
  fire: number
  earth: number
  metal: number
  water: number
}

// 大运一步
export interface DaYunStep {
  startAge: number     // 起运年龄
  endAge: number
  stem: string         // 大运天干
  branch: string       // 大运地支
  decade: number       // 第几步
  summary?: string     // 大运小结（原型用）
}

// 流年（按年）
export interface LiuNian {
  year: number
  stem: string
  branch: string
  summary?: string     // 流年小结（原型用）
}

// 喜用神（简化版）
export interface XiYongShen {
  school: 'fuyi' | 'tiaohou' | 'zonghe'  // 扶抑/调候/综合
  favorable: string[]                     // 喜用五行
  unfavorable: string[]                   // 忌神五行
  method: string                          // 方法说明
}

// 盘面 JSON（简化版，原型用）
export interface BaziChart {
  id: string
  ownerName: string
  birthDate: string         // 公历 ISO
  birthTime: string         // 时辰（如 "子时 23:00-01:00"）
  gender: 'male' | 'female'
  yearPillar: Pillar
  monthPillar: Pillar
  dayPillar: Pillar
  hourPillar: Pillar
  fiveElements: FiveElements
  dayMaster: string         // 日主天干
  dayMasterStrength: 'strong' | 'weak' | 'balanced'
  xiYongShen: XiYongShen
  daYun: DaYunStep[]
  liuNian: LiuNian[]
  rules: {
    ziShi: 'yezishi' | 'chuantong'  // 子时换日流派
    nianJie: 'lichun' | 'chunjie' | 'yuandan'  // 年界
    yueJie: 'jieqi' | 'nongli'  // 月界
    trueSolarTime: boolean  // 真太阳时
  }
}

// 用户（简化）
export interface UserInfo {
  id: string
  nickname: string
  email: string
  membership: 'free' | 'monthly' | 'yearly'
  membershipExpireAt?: string
  remainingChatQuota: number  // 本月追问剩余
  avatarColor: string         // 头像底色
}

// 对话消息
export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  timestamp: string
  streaming?: boolean  // 流式中
}

// 学习中心文章
export interface LearnArticle {
  slug: string
  title: string
  category: string
  excerpt: string           // 试读摘要
  bodyPreview: string       // 正文预览（会员解锁完整）
  readMinutes: number
  publishedAt: string
}

// 名人命盘
export interface Celebrity {
  slug: string
  name: string
  birthDate: string
  bio: string
  chart: BaziChart
  sourceNote: string  // 「据史料推定」等标注
}

// 管理端：用户列表项
export interface AdminUserRow {
  id: string
  email: string
  nickname: string
  membership: 'free' | 'monthly' | 'yearly'
  chartCount: number
  aiCallCount: number
  registeredAt: string
  status: 'active' | 'banned' | 'deleted'
}

// 管理端：排盘记录
export interface AdminChartRow {
  id: string
  ownerEmail: string
  ownerName: string
  createdAt: string
  rules: BaziChart['rules']
  xiYongShenSchool: string
  dayMaster: string
}

// 管理端：对话记录
export interface AdminConversationRow {
  id: string
  ownerEmail: string
  ownerName: string
  startedAt: string
  model: string
  messageCount: number
  costCents: number
  type: 'chat' | 'single'
}

// 管理端：订单
export interface AdminOrderRow {
  id: string
  ownerEmail: string
  amountCents: number
  currency: string
  plan: 'monthly' | 'yearly'
  status: 'paid' | 'pending' | 'refunded' | 'failed'
  createdAt: string
  refundedAt?: string
}

// 管理端：日志
export interface AdminLogRow {
  id: string
  timestamp: string
  operator: string          // 管理员邮箱
  action: string            // 中文动作名
  target: string            // 中文对象描述
  result: '成功' | '失败' | '告警'
  detail: string
  category: '审计' | '操作' | '系统错误'
}
