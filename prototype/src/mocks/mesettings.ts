// ============================================================
// 文件作用：用户视角「设置与隐私」页 mock（登录设备列表 + 通知开关默认态 + 数据卡片）
// 使用方：  src/pages/me/Settings.tsx
// 对外暴露：meLoginDevices、meNotificationSettings、meDataExport、meAccountDanger（及类型 MeDevice、MeNotificationSetting）
// 纪律：    常量集中在这，页面只负责渲染与本地 state，不散硬编码
// ============================================================

// 登录设备：name/desc（厂商与系统）/lastActive（最近活跃）/current（是否当前设备）
export interface MeDevice {
  id: string
  name: string
  lastActive: string
  current?: boolean
}

export const meLoginDevices: MeDevice[] = [
  { id: 'dev-001', name: 'MacBook Pro · Chrome', lastActive: '当前会话', current: true },
  { id: 'dev-002', name: 'iPhone 15 · Safari', lastActive: '2026-08-18 21:36' },
  { id: 'dev-003', name: 'Windows · Edge', lastActive: '2026-08-02 09:12' },
]

// 通知与授权开关：key 用于标识，label 为开关文案，hint 为说明
export interface MeNotificationSetting {
  key: string
  label: string
  hint: string
  defaultOn: boolean
}

export const meNotificationSettings: MeNotificationSetting[] = [
  { key: 'daily-new', label: '每日指引推送', hint: '每日一条今日建议，可随时关闭。', defaultOn: true },
  { key: 'report-done', label: '报告完成提醒', hint: '报告生成完成后发一封提醒，不涉及内容推送。', defaultOn: true },
  { key: 'research-optin', label: '匿名调研授权', hint: '允许匿名使用你的命盘数据做研究；不包含任何联系方式与真实身份。', defaultOn: false },
]

// 数据导出与注销说明（粒度文案，不承诺全部数据字段以免夸大）
export const meDataExport = {
  title: '导出全部数据',
  desc: '打包下载你的命盘、报告与追问记录，便于留档与迁移。下载链接发到账户邮箱。',
}

export const meAccountDanger = {
  title: '注销账户',
  desc: '注销后账户、订阅与已生成内容将被删除且无法恢复。此操作不可撤销，请慎重。',
}