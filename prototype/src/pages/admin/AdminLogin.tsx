// ============================================================
// 文件作用：管理端登录（邮箱 + 密码 + 强密码提示 + 审计提示）—— 全中文
// 使用方：  路由 /admin/login
// 对外暴露：<AdminLogin>
// 纪律：    UI 规范 §7：标签/按钮/状态/筛选一律中文；楷体页标题；绿色主按钮；
//           登录成功跳转 /admin（原型无真实鉴权，仅示意流转）；「保持登录 7 天」受控
// ============================================================

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { toast } from '../../components/ui/Toast'
import { adminLoginCopy } from '../../mocks/adminAuth'

export function AdminLogin() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  // 「保持登录 7 天」受控勾选
  const [remember, setRemember] = useState(false)

  /** 提交登录：空值拦截 → toast 反馈 → 跳转管理端首页 */
  function handleSubmit() {
    if (!email.trim() || !password.trim()) {
      toast.error('请输入管理员邮箱与密码')
      return
    }
    // 原型阶段：不校验白名单与密码强度，直接示意登录成功
    toast.success('登录成功（原型占位：未接入管理端鉴权），登录动作已记审计')
    navigate('/admin')
  }

  return (
    <div className="min-h-screen bg-paper flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card bordered padding="lg">
          <span className="eyebrow">管理端登录</span>
          <h1 className="page-title text-ink mt-2 mb-1">{adminLoginCopy.title}</h1>
          <p className="text-base text-ink-secondary mb-6">{adminLoginCopy.sub}</p>

          <div className="space-y-3">
            <Input
              label={adminLoginCopy.emailLabel}
              placeholder={adminLoginCopy.emailPlaceholder}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Input
              label={adminLoginCopy.passwordLabel}
              type="password"
              placeholder={adminLoginCopy.passwordPlaceholder}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <label className="flex items-center gap-2 text-2xs text-ink-secondary">
              <input
                type="checkbox"
                className="accent-green"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              /> {adminLoginCopy.remember}
            </label>
            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={handleSubmit}
            >
              {adminLoginCopy.submit}
            </Button>
          </div>

          <p className="text-3xs text-ink-muted mt-4 pt-3 border-t border-line-soft">{adminLoginCopy.auditHint}</p>
        </Card>
        <p className="text-center mt-3 text-2xs text-ink-secondary">
          <Link to="/" className="text-green hover:underline">{adminLoginCopy.backToSite}</Link>
        </p>
      </div>
    </div>
  )
}
