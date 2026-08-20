// ============================================================
// 文件作用：数据看板 mock（注册/排盘/AI 调用/订阅/收入/转化 + 趋势）
// 使用方：  src/pages/admin/AdminDashboard.tsx
// 对外暴露：dashboardMetrics、dashboardTrend
// ============================================================

export const dashboardMetrics = [
  { label: '今日注册', value: 38, unit: '人', delta: '+12.4%', tone: 'success' as const },
  { label: '今日排盘', value: 256, unit: '次', delta: '+8.1%', tone: 'success' as const },
  { label: '今日 AI 调用', value: 1843, unit: '次', delta: '+22.6%', tone: 'success' as const },
  { label: '本月订阅收入', value: 12840, unit: '元', delta: '+4.7%', tone: 'success' as const },
  { label: '付费转化率', value: 6.8, unit: '%', delta: '-0.3%', tone: 'warn' as const },
  { label: '本月退款金额', value: 320, unit: '元', delta: '+0.0%', tone: 'neutral' as const },
]

// 30 天趋势（注册 + 排盘 + AI 调用 三个序列）
export const dashboardTrend = {
  range: '近 30 天',
  series: [
    { label: '注册', values: [22, 28, 31, 35, 40, 33, 38, 42, 36, 41, 39, 45, 48, 44, 50, 47, 52, 49, 55, 51, 58, 54, 60, 57, 63, 59, 65, 62, 67, 70] },
    { label: '排盘', values: [180, 195, 210, 200, 225, 218, 232, 240, 235, 248, 252, 260, 255, 268, 272, 280, 275, 288, 292, 300, 305, 310, 315, 320, 318, 325, 330, 335, 340, 348] },
    { label: 'AI 调用', values: [1100, 1200, 1320, 1280, 1400, 1380, 1480, 1520, 1490, 1560, 1600, 1680, 1650, 1720, 1780, 1820, 1790, 1860, 1900, 1950, 1980, 2020, 2080, 2120, 2100, 2160, 2200, 2240, 2280, 2320] },
  ],
}
