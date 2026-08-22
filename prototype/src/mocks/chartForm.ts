// ============================================================
// 文件作用：创建命盘页 mock（时区选项、排盘规则流派选项）
// 使用方：  src/pages/chart/ChartNew.tsx
// 对外暴露：timezoneOptions、ziShiOptions、nianJieOptions、yueJieOptions
// 说明：    旧版导出的 hourOptions 无任何消费方（出生时间用 <input type="time">，
//           不走时辰下拉），已按死代码清理移除；
//           时区选项覆盖城市列表全部城市（含洛杉矶 America/Los_Angeles）
// ============================================================

export const timezoneOptions = [
  { value: 'Asia/Shanghai', label: 'GMT+8 · 北京时间' },
  { value: 'Asia/Hong_Kong', label: 'GMT+8 · 香港时间' },
  { value: 'Asia/Taipei', label: 'GMT+8 · 台北时间' },
  { value: 'Asia/Tokyo', label: 'GMT+9 · 日本标准时间' },
  { value: 'Asia/Seoul', label: 'GMT+9 · 韩国标准时间' },
  { value: 'Europe/London', label: 'GMT+0 · 英国时间' },
  { value: 'America/New_York', label: 'GMT-5 · 东部时间' },
  { value: 'America/Los_Angeles', label: 'GMT-8 · 洛杉矶时间' },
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
