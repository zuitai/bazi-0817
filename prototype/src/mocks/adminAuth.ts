// ============================================================
// 文件作用：管理端登录 mock（邮箱 + 密码 + 强密码提示 + 审计提示）
// 使用方：  src/pages/admin/AdminLogin.tsx
// 对外暴露：adminLoginCopy
// ============================================================

export const adminLoginCopy = {
  title: '管理后台登录',
  sub: '仅管理员可登录；登录动作写入审计日志；强密码（≥12 位，含大小写数字符号）。',
  emailLabel: '管理员邮箱',
  emailPlaceholder: 'owner@bazi.local',
  passwordLabel: '密码',
  passwordPlaceholder: '至少 12 位，含大小写数字符号',
  remember: '保持登录 7 天',
  submit: '登录',
  auditHint: '所有登录尝试都会记录：时间、IP 摘要、操作人；失败也会留痕。',
  backToSite: '返回用户端',
}
