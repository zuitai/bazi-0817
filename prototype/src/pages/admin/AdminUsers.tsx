// ============================================================
// 文件作用：管理端用户管理（搜索/筛选/分页 + 详情 + 封禁/删除/调额度 二次确认）
// 使用方：  路由 /admin/users
// 对外暴露：<AdminUsers>
// 纪律：    全中文；选中行浅绿底；危险操作（封禁/删除/调额度）一律 ConfirmModal + 必填原因记审计；
//           行选中键盘可达（Tab 聚焦 + Enter/空格）；详情「排盘记录/AI 对话」真实跳转并携带 ?user=
// ============================================================

import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Input, Select } from '../../components/ui/Input'
import { ConfirmModal } from '../../components/ui/ConfirmModal'
import { toast } from '../../components/ui/Toast'
import { adminUsers } from '../../mocks/adminUsers'
import type { AdminUserRow } from '../../types/chart'

const statusLabel = { active: '正常', banned: '已封禁', deleted: '已注销' } as const
const statusTone = { active: 'good-soft', banned: 'bad-soft', deleted: 'neutral' } as const
const membershipLabel = { free: '免费', monthly: '月订阅', yearly: '年订阅' } as const

// 分页大小：列表统一分页控件的最小演示单位
const PAGE_SIZE = 5

/** 危险动作弹窗状态：封禁 / 删除 / 手动调额度，均需必填原因写入审计 */
interface UserAction {
  type: 'ban' | 'delete' | 'quota'
  userId: string
  nickname: string
  email: string
}

export function AdminUsers() {
  const navigate = useNavigate()
  const [selectedId, setSelectedId] = useState<string | null>(adminUsers[0]?.id ?? null)
  const [action, setAction] = useState<UserAction | null>(null)

  // 列表三件套：搜索 + 筛选 + 分页（前端过滤）
  const [keyword, setKeyword] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [membershipFilter, setMembershipFilter] = useState('all')
  const [page, setPage] = useState(1)

  // 关键词匹配邮箱或昵称；状态与会员精确匹配
  const filtered = useMemo(() => {
    const kw = keyword.trim().toLowerCase()
    return adminUsers.filter((u) => {
      if (kw && !u.email.toLowerCase().includes(kw) && !u.nickname.toLowerCase().includes(kw)) return false
      if (statusFilter !== 'all' && u.status !== statusFilter) return false
      if (membershipFilter !== 'all' && u.membership !== membershipFilter) return false
      return true
    })
  }, [keyword, statusFilter, membershipFilter])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const selected = adminUsers.find((u) => u.id === selectedId)

  /** 行选中（鼠标点击与键盘 Enter/空格共用） */
  function selectRow(u: AdminUserRow) {
    setSelectedId(u.id)
  }

  /** 操作列按账号状态区分：正常→封禁/删除；已封禁→解封；已注销→不可操作 */
  function renderRowActions(u: AdminUserRow) {
    if (u.status === 'deleted') return <span className="text-ink-muted">—</span>
    if (u.status === 'banned') {
      return (
        <button
          className="text-green hover:underline"
          onClick={(e) => { e.stopPropagation(); toast.success(`已解封 ${u.email}，账号恢复正常登录，审计已记录`) }}
        >解封</button>
      )
    }
    return (
      <>
        <button
          className="text-gold-text hover:underline"
          onClick={(e) => { e.stopPropagation(); setAction({ type: 'ban', userId: u.id, nickname: u.nickname, email: u.email }) }}
        >封禁</button>
        <button
          className="ml-3 text-red hover:underline"
          onClick={(e) => { e.stopPropagation(); setAction({ type: 'delete', userId: u.id, nickname: u.nickname, email: u.email }) }}
        >删除</button>
      </>
    )
  }

  return (
    <div>
      <h1 className="page-title text-ink mb-1">用户管理</h1>
      <p className="text-base text-ink-secondary mb-5">查询 / 详情 / 封禁 / 删除（级联） / 跳转排盘与对话</p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 列表 */}
        <Card padding="md" className="lg:col-span-2 overflow-x-auto">
          {/* 搜索 + 筛选条 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
            <Input
              label="搜索"
              placeholder="邮箱 / 昵称"
              value={keyword}
              onChange={(e) => { setKeyword(e.target.value); setPage(1) }}
              aria-label="搜索用户（邮箱或昵称）"
            />
            <Select
              label="状态"
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
              options={[{ value: 'all', label: '全部' }, { value: 'active', label: '正常' }, { value: 'banned', label: '已封禁' }, { value: 'deleted', label: '已注销' }]}
            />
            <Select
              label="会员"
              value={membershipFilter}
              onChange={(e) => { setMembershipFilter(e.target.value); setPage(1) }}
              options={[{ value: 'all', label: '全部' }, { value: 'free', label: '免费' }, { value: 'monthly', label: '月订阅' }, { value: 'yearly', label: '年订阅' }]}
            />
          </div>

          <table className="w-full text-base">
            <thead>
              <tr className="text-left border-b border-line-soft">
                <th className="py-2 text-2xs text-ink-secondary">邮箱</th>
                <th className="py-2 text-2xs text-ink-secondary">昵称</th>
                <th className="py-2 text-2xs text-ink-secondary">会员</th>
                <th className="py-2 text-2xs text-ink-secondary">排盘/AI</th>
                <th className="py-2 text-2xs text-ink-secondary">状态</th>
                <th className="py-2 text-2xs text-ink-secondary">操作</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.map((u) => (
                <tr
                  key={u.id}
                  tabIndex={0}
                  aria-selected={selectedId === u.id}
                  className={`border-b border-line-soft last:border-0 cursor-pointer outline-none focus-visible:bg-paper-sunk ${selectedId === u.id ? 'bg-green-soft' : 'hover:bg-paper-sunk'}`}
                  onClick={() => selectRow(u)}
                  onKeyDown={(e) => {
                    // 键盘可达：Enter 或空格等同点击选中
                    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectRow(u) }
                  }}
                >
                  <td className="py-2 text-ink">{u.email}</td>
                  <td className="py-2 text-ink-secondary">{u.nickname}</td>
                  <td className="py-2 text-ink-secondary">{membershipLabel[u.membership]}</td>
                  <td className="py-2 text-ink-secondary">{u.chartCount} / {u.aiCallCount}</td>
                  <td className="py-2"><Badge tone={statusTone[u.status]}>{statusLabel[u.status]}</Badge></td>
                  <td className="py-2 text-2xs">{renderRowActions(u)}</td>
                </tr>
              ))}
              {pageRows.length === 0 && (
                <tr><td colSpan={6} className="py-6 text-center text-2xs text-ink-muted">没有符合条件的用户，请调整搜索或筛选条件</td></tr>
              )}
            </tbody>
          </table>

          {/* 分页控件 */}
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-line-soft">
            <span className="text-2xs text-ink-secondary">共 {filtered.length} 条 · 第 {safePage}/{totalPages} 页</span>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>上一页</Button>
              <Button variant="ghost" size="sm" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)}>下一页</Button>
            </div>
          </div>
        </Card>

        {/* 详情：flex 纵向布局，让空态提示在剩余空间垂直居中填充，与左侧列表卡高度平衡 */}
        <Card bordered className="flex flex-col">
          <h3 className="text-base serif-title text-ink mb-3">用户详情</h3>
          {selected ? (
            <div className="space-y-2 text-base">
              <div><span className="text-ink-secondary">邮箱：</span>{selected.email}</div>
              <div><span className="text-ink-secondary">昵称：</span>{selected.nickname}</div>
              <div><span className="text-ink-secondary">会员：</span>{membershipLabel[selected.membership]}</div>
              <div><span className="text-ink-secondary">注册：</span>{selected.registeredAt}</div>
              <div><span className="text-ink-secondary">排盘：</span>{selected.chartCount} 次</div>
              <div><span className="text-ink-secondary">AI 调用：</span>{selected.aiCallCount} 次</div>
              <div><span className="text-ink-secondary">状态：</span><Badge tone={statusTone[selected.status]}>{statusLabel[selected.status]}</Badge></div>
              <div className="pt-3 mt-3 border-t border-line-soft flex gap-2 flex-wrap">
                {/* 真实跳转到对应列表页并由目标页接收 ?user= 预筛 */}
                <Button variant="secondary" size="sm" onClick={() => navigate(`/admin/charts?user=${encodeURIComponent(selected.email)}`)}>排盘记录</Button>
                <Button variant="secondary" size="sm" onClick={() => navigate(`/admin/conversations?user=${encodeURIComponent(selected.email)}`)}>AI 对话</Button>
                {/* 与相邻「排盘记录 / AI 对话」统一为描边按钮（原 ghost 纯文字，视觉不一致） */}
                <Button variant="secondary" size="sm" onClick={() => setAction({ type: 'quota', userId: selected.id, nickname: selected.nickname, email: selected.email })}>手动调额度</Button>
              </div>
            </div>
          ) : (
            /* 空态：占满剩余空间并水平垂直居中，避免卡片下半部大片空白 */
            <div className="flex-1 flex items-center justify-center py-8">
              <p className="text-2xs text-ink-muted">选择左侧用户查看详情</p>
            </div>
          )}
        </Card>
      </div>

      {/* 封禁 / 删除 / 手动调额度 二次确认弹窗（必填原因写入审计） */}
      <ConfirmModal
        open={action !== null}
        title={action?.type === 'ban' ? '封禁用户' : action?.type === 'delete' ? '删除用户（级联）' : '手动调额度'}
        description={
          action?.type === 'ban'
            ? `确认封禁用户「${action?.nickname}」（${action?.email}）？封禁期间该用户无法登录；操作记入审计日志。`
            : action?.type === 'delete'
              ? `确认删除用户「${action?.nickname}」及其全部关联数据（排盘 / 报告 / 对话 / 订单匿名化保留）？此操作不可撤销。`
              : `为「${action?.nickname}」（${action?.email}）手动调整本月追问额度；请在原因中写明调整幅度与理由；操作记入审计日志。`
        }
        confirmText={action?.type === 'ban' ? '封禁' : action?.type === 'delete' ? '删除' : '确认调整'}
        requireReason
        danger={action?.type === 'ban' || action?.type === 'delete'}
        onConfirm={(reason) => {
          toast.success(`${action?.type === 'ban' ? '封禁' : action?.type === 'delete' ? '删除' : '额度调整'}已记录审计：${reason}`)
          setAction(null)
        }}
        onCancel={() => setAction(null)}
      />
    </div>
  )
}
