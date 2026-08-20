// ============================================================
// 文件作用：管理端对话管理（所有用户 AI 对话）
// 使用方：  路由 /admin/conversations
// 对外暴露：<AdminConversations>
// 纪律：    全中文；筛选卡 + 列表 + 详情卡 paper-card；选中行浅绿
// ============================================================

import { useState } from 'react'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Select } from '../../components/ui/Input'
import { adminConversations } from '../../mocks/adminConversations'

export function AdminConversations() {
  const [openId, setOpenId] = useState<string | null>(null)
  const opened = adminConversations.find((c) => c.id === openId)

  return (
    <div>
      <h1 className="page-title text-ink mb-1">对话管理</h1>
      <p className="text-base text-ink-secondary mb-5">所有用户 AI 对话；按用户 / 时间 / 模型筛选；详情含完整内容与费用</p>

      {/* 筛选条 */}
      <Card className="mb-4">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <Select label="用户" options={[{ value: 'all', label: '全部用户' }]} defaultValue="all" />
          <Select label="模型" options={[{ value: 'all', label: '全部模型' }, { value: 'deepseek-chat', label: 'DeepSeek Chat' }, { value: 'openai-gpt-4o-mini', label: 'GPT-4o mini' }]} defaultValue="all" />
          <Select label="类型" options={[{ value: 'all', label: '全部' }, { value: 'chat', label: '追问对话' }, { value: 'single', label: '单次生成' }]} defaultValue="all" />
          <Select label="时间" options={[{ value: 'today', label: '今日' }, { value: 'week', label: '近 7 天' }, { value: 'month', label: '近 30 天' }]} defaultValue="today" />
          <div className="flex items-end gap-2">
            <Button variant="primary">查询</Button>
            <Button variant="ghost">重置</Button>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card bordered padding="md" className="lg:col-span-2 overflow-x-auto">
          <table className="w-full text-base">
            <thead>
              <tr className="text-left border-b border-line-soft">
                <th className="py-2 text-2xs text-ink-secondary">会话 ID</th>
                <th className="py-2 text-2xs text-ink-secondary">用户</th>
                <th className="py-2 text-2xs text-ink-secondary">开始时间</th>
                <th className="py-2 text-2xs text-ink-secondary">模型</th>
                <th className="py-2 text-2xs text-ink-secondary">消息/费用</th>
                <th className="py-2 text-2xs text-ink-secondary">类型</th>
                <th className="py-2 text-2xs text-ink-secondary">操作</th>
              </tr>
            </thead>
            <tbody>
              {adminConversations.map((c) => (
                <tr key={c.id} className="border-b border-line-soft last:border-0 hover:bg-paper-sunk">
                  <td className="py-2 text-ink font-mono text-2xs">{c.id}</td>
                  <td className="py-2 text-ink-secondary">{c.ownerName}<br /><span className="text-3xs text-ink-muted">{c.ownerEmail}</span></td>
                  <td className="py-2 text-ink-secondary">{c.startedAt}</td>
                  <td className="py-2 text-2xs text-ink">{c.model}</td>
                  <td className="py-2 text-ink-secondary">{c.messageCount} 条 · {(c.costCents / 100).toFixed(2)} 元</td>
                  <td className="py-2"><Badge tone={c.type === 'chat' ? 'gold' : 'neutral'}>{c.type === 'chat' ? '追问对话' : '单次生成'}</Badge></td>
                  <td className="py-2 text-2xs">
                    <button className="text-green hover:underline" onClick={() => setOpenId(c.id)}>查看</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <Card bordered>
          <h3 className="text-base serif-title text-ink mb-3">会话详情</h3>
          {opened ? (
            <div className="space-y-2 text-base">
              <div><span className="text-ink-secondary">会话 ID：</span><span className="font-mono text-2xs">{opened.id}</span></div>
              <div><span className="text-ink-secondary">用户：</span>{opened.ownerName}（{opened.ownerEmail}）</div>
              <div><span className="text-ink-secondary">开始：</span>{opened.startedAt}</div>
              <div><span className="text-ink-secondary">模型：</span>{opened.model}</div>
              <div><span className="text-ink-secondary">类型：</span>{opened.type === 'chat' ? '追问对话（多轮）' : '单次生成'}</div>
              <div><span className="text-ink-secondary">消息数：</span>{opened.messageCount}</div>
              <div><span className="text-ink-secondary">本次费用：</span>{(opened.costCents / 100).toFixed(2)} 元</div>
              <div className="pt-3 mt-3 border-t border-line-soft">
                <div className="text-2xs text-ink-muted mb-1">对话内容（仅示例骨架，原型不展示真实消息）</div>
                <div className="bg-paper-sunk border border-line-soft rounded-md p-2 text-2xs text-ink-secondary">
                  {opened.type === 'chat'
                    ? '用户：… 助手：…（按消息数省略展示）'
                    : '助手：示例解读文本，含依据卡片。'}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-2xs text-ink-muted">选择左侧会话查看详情</p>
          )}
        </Card>
      </div>
    </div>
  )
}
