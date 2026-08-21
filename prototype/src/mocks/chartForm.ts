// ============================================================
// 文件作用：创建命盘页 mock（时辰选项、时区选项、流派选项）
// 使用方：  src/pages/chart/ChartNew.tsx
// 对外暴露：hourOptions、timezoneOptions、ruleOptions
// ============================================================

export const hourOptions = [
  { value: 'zi', label: '子时 (23:00-01:00)' },
  { value: 'chou', label: '丑时 (01:00-03:00)' },
  { value: 'yin', label: '寅时 (03:00-05:00)' },
  { value: 'mao', label: '卯时 (05:00-07:00)' },
  { value: 'chen', label: '辰时 (07:00-09:00)' },
  { value: 'si', label: '巳时 (09:00-11:00)' },
  { value: 'wu', label: '午时 (11:00-13:00)' },
  { value: 'wei', label: '未时 (13:00-15:00)' },
  { value: 'shen', label: '申时 (15:00-17:00)' },
  { value: 'you', label: '酉时 (17:00-19:00)' },
  { value: 'xu', label: '戌时 (19:00-21:00)' },
  { value: 'hai', label: '亥时 (21:00-23:00)' },
]

export const timezoneOptions = [
  { value: 'Asia/Shanghai', label: 'GMT+8 · 北京时间' },
  { value: 'Asia/Hong_Kong', label: 'GMT+8 · 香港时间' },
  { value: 'Asia/Taipei', label: 'GMT+8 · 台北时间' },
  { value: 'Asia/Tokyo', label: 'GMT+9 · 日本标准时间' },
  { value: 'Asia/Seoul', label: 'GMT+9 · 韩国标准时间' },
  { value: 'Europe/London', label: 'GMT+0 · 英国时间' },
  { value: 'America/New_York', label: 'GMT-5 · 东部时间' },
]

// 子时换日流派
export const ziShiOptions = [
  { value: 'yezishi', label: '夜子时（当日 23:00-24:00 日柱取当日）' },
  { value: 'chuantong', label: '传统古法（当日 23:00-24:00 日柱取次日）' },
]
// 年界
export const nianJieOptions = [
  { value: 'lichun', label: '立春（推荐）' },
  { value: 'chunjie', label: '春节（农历正月初一）' },
  { value: 'yuandan', label: '元旦（公历 1 月 1 日）' },
]
// 月界
export const yueJieOptions = [
  { value: 'jieqi', label: '节气（推荐）' },
  { value: 'nongli', label: '农历月首' },
]
