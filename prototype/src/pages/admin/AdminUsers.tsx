// ============================================================
// 文件作用：管理端用户管理（列表 + 详情 + 封禁/删除按钮 + 二次确认）
// 使用方：  路由 /admin/users
// 对外暴露：<AdminUsers>
// 纪律：    全中文；选中行浅绿底；操作链接绿色；详情卡 paper-card
// ============================================================

import { useState } from 'react'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { ConfirmModal } from '../../components/ui/ConfirmModal'
import { toast } from '../../components/ui/Toast'
import { adminUsers } from '../../mocks/adminUsers'

const statusLabel = { active: '正常', banned: '已封禁', deleted: '已注销' } as const
const statusTone = { active: 'good-soft', banned: 'bad-soft', deleted: 'neutral' } as const
const membershipLabel = { free: '免费', monthly: '月订阅', yearly: '年订阅' } as const

export function AdminUsers() {
  const [selectedId, setSelectedId] = useState<string | null>(adminUsers[0]?.id ?? null)
  const [modal, setModal] = useState<null | { type: 'ban' | 'delete'; userId: string; nickname: string }>(null)
  const selected = adminUsers.find((u) => u.id === selectedId)

  return (
    <div>
      <h1 className="page-title text-ink mb-1">用户管理</h1>
      <p className="text-base text-ink-secondary mb-5">查询 / 详情 / 封禁 / 删除（级联） / 跳转排盘与对话</p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 列表 */}
        <Card padding="md" className="lg:col-span-2 overflow-x-auto">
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
              {adminUsers.map((u) => (
                <tr key={u.id} className={`border-b border-line-soft last:border-0 cursor-pointer ${selectedId === u.id ? 'bg-green-soft' : 'hover:bg-paper-sunk'}`} onClick={() => setSelectedId(u.id)}>
                  <td className="py-2 text-ink">{u.email}</td>
                  <td className="py-2 text-ink-secondary">{u.nickname}</td>
                  <td className="py-2 text-ink-secondary">{membershipLabel[u.membership]}</td>
                  <td className="py-2 text-ink-secondary">{u.chartCount} / {u.aiCallCount}</td>
                  <td className="py-2"><Badge tone={statusTone[u.status]}>{statusLabel[u.status]}</Badge></td>
                  <td className="py-2 text-2xs">
                    <button
                      className="text-gold-text hover:underline"
                      onClick={(e) => { e.stopPropagation(); setModal({ type: 'ban', userId: u.id, nickname: u.nickname }) }}
                    >封禁</button>
                    <button
                      className="ml-3 text-red hover:underline"
                      onClick={(e) => { e.stopPropagation(); setModal({ type: 'delete', userId: u.id, nickname: u.nickname }) }}
                    >删除</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        {/* 详情 */}
        <Card bordered>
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
                <Button variant="secondary" size="sm" onClick={() => toast.info('跳转到该用户的排盘列表（原型占位）')}>排盘记录</Button>
                <Button variant="secondary" size="sm" onClick={() => toast.info('跳转到该用户的对话列表（原型占位）')}>AI 对话</Button>
                <Button variant="ghost" size="sm">手动调额度</Button>
              </div>
            </div>
          ) : (
            <p className="text-2xs text-ink-muted">选择左侧用户查看详情</p>
          )}
        </Card>
      </div>

      {/* 二次确认弹窗 */}
      <ConfirmModal
        open={modal !== null}
        title={modal?.type === 'ban' ? '封禁用户' : '删除用户（级联）'}
        description={modal?.type === 'ban'
          ? `确认封禁用户「${modal?.nickname}」？封禁期间该用户无法登录；操作记入审计日志。`
          : `确认删除用户「${modal?.nickname}」及其全部关联数据（排盘 / 报告 / 对话 / 订单匿名化保留）？此操作不可撤销。`}
        confirmText={modal?.type === 'ban' ? '封禁' : '删除'}
        requireReason
        danger={modal?.type === 'delete'}
        onConfirm={(reason) => {
          toast.success(`${modal?.type === 'ban' ? '封禁' : '删除'}已记录审计：${reason}`)
          setModal(null)
        }}
        onCancel={() => setModal(null)}
      />
    </div>
  )
}
