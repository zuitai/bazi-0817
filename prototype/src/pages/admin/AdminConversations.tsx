// ============================================================
// 文件作用：管理端对话管理（所有用户 AI 对话；筛选接活 + 多轮消息气泡详情）
// 使用方：  路由 /admin/conversations
// 对外暴露：<AdminConversations>
// 纪律：    全中文；筛选受控接活（前端过滤）；时间默认"全部"（与默认展示全部数据一致）；
//           支持从用户管理跳入的 ?user= 预筛；行点击选中详情 + 键盘可达（与用户管理页一致）
// ============================================================

import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Select } from '../../components/ui/Input'
import { adminConversations } from '../../mocks/adminConversations'
import type { AdminConversationMessage } from '../../mocks/adminConversations'

interface ConversationFilter {
  user: string
  model: string
  type: string
  time: string
}
const EMPTY_FILTER: ConversationFilter = { user: 'all', model: 'all', type: 'all', time: 'all' }

/** 单条消息气泡：管理员视角只读展示 */
function MessageBubble({ msg }: { msg: AdminConversationMessage }) {
  const isUser = msg.role === 'user'
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[85%] rounded-md px-3 py-2 text-2xs leading-relaxed ${isUser ? 'bg-green-soft text-ink' : 'bg-paper-soft border border-line-soft text-ink-secondary'}`}>
        <div className="text-3xs text-ink-muted mb-0.5">{isUser ? '用户' : '助手'}</div>
        {msg.content}
      </div>
    </div>
  )
}

export function AdminConversations() {
  // 用户管理页「AI 对话」跳入时携带 ?user=<email>，用于预筛
  const [searchParams] = useSearchParams()
  const presetUser = searchParams.get('user') ?? 'all'

  // 草稿态与应用态分离（查询按钮生效）
  const [draft, setDraft] = useState<ConversationFilter>({ ...EMPTY_FILTER, user: presetUser })
  const [applied, setApplied] = useState<ConversationFilter>({ ...EMPTY_FILTER, user: presetUser })
  // 当前打开详情的会话 ID
  const [openId, setOpenId] = useState<string | null>(null)

  // 用户 / 模型下拉选项均从数据派生
  const userOptions = useMemo(() => {
    const seen = new Map<string, string>()
    adminConversations.forEach((c) => { if (!seen.has(c.ownerEmail)) seen.set(c.ownerEmail, c.ownerName) })
    return [{ value: 'all', label: '全部用户' }, ...[...seen.entries()].map(([email, name]) => ({ value: email, label: `${name}（${email}）` }))]
  }, [])
  const modelOptions = useMemo(() => {
    const models = [...new Set(adminConversations.map((c) => c.model))]
    return [{ value: 'all', label: '全部模型' }, ...models.map((m) => ({ value: m, label: m }))]
  }, [])

  // 前端过滤
  const filtered = useMemo(() => adminConversations.filter((c) => {
    if (applied.user !== 'all' && c.ownerEmail !== applied.user) return false
    if (applied.model !== 'all' && c.model !== applied.model) return false
    if (applied.type !== 'all' && c.type !== applied.type) return false
    return true
  }), [applied])

  /** 应用筛选 */
  function applyFilter() {
    setApplied({ ...draft })
    setOpenId(null)
  }

  /** 重置筛选 */
  function resetFilter() {
    setDraft({ ...EMPTY_FILTER })
    setApplied({ ...EMPTY_FILTER })
    setOpenId(null)
  }

  /** 行选中（鼠标点击与键盘 Enter/空格共用，与用户管理页一致） */
  function selectRow(id: string) {
    setOpenId(id)
  }

  const opened = adminConversations.find((c) => c.id === openId)

  return (
    <div>
      <h1 className="page-title text-ink mb-1">对话管理</h1>
      <p className="text-base text-ink-secondary mb-5">所有用户 AI 对话；按用户 / 时间 / 模型筛选；详情含完整内容与费用</p>

      {/* 筛选条（受控；时间档默认"全部"，与默认展示全部日期一致） */}
      <Card className="mb-4">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <Select label="用户" options={userOptions} value={draft.user} onChange={(e) => setDraft({ ...draft, user: e.target.value })} />
          <Select label="模型" options={modelOptions} value={draft.model} onChange={(e) => setDraft({ ...draft, model: e.target.value })} />
          <Select label="类型" options={[{ value: 'all', label: '全部' }, { value: 'chat', label: '追问对话' }, { value: 'single', label: '单次生成' }]} value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value })} />
          <Select label="时间" options={[{ value: 'all', label: '全部' }, { value: 'today', label: '今日' }, { value: 'week', label: '近 7 天' }, { value: 'month', label: '近 30 天' }]} value={draft.time} onChange={(e) => setDraft({ ...draft, time: e.target.value })} />
          <div className="flex items-end gap-2">
            <Button variant="primary" onClick={applyFilter}>查询</Button>
            <Button variant="ghost" onClick={resetFilter}>重置</Button>
          </div>
        </div>
        {/* 时间档为原型占位：mock 数据集中在同一日，聚合接入后端后生效 */}
        {applied.time !== 'all' && (
          <p className="mt-2 text-3xs text-ink-muted">时间档筛选接入后端后生效（原型数据集中展示当日记录）</p>
        )}
      </Card>

      {applied.user !== 'all' && (
        <p className="mb-3 text-2xs text-ink-secondary">已按用户预筛：<span className="text-ink">{applied.user}</span>（可重置后查看全部）</p>
      )}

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
              {filtered.map((c) => (
                <tr
                  key={c.id}
                  tabIndex={0}
                  aria-selected={openId === c.id}
                  className={`border-b border-line-soft last:border-0 cursor-pointer outline-none focus-visible:bg-paper-sunk ${openId === c.id ? 'bg-green-soft' : 'hover:bg-paper-sunk'}`}
                  onClick={() => selectRow(c.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectRow(c.id) }
                  }}
                >
                  <td className="py-2 text-ink font-mono text-2xs">{c.id}</td>
                  <td className="py-2 text-ink-secondary">{c.ownerName}<br /><span className="text-3xs text-ink-muted">{c.ownerEmail}</span></td>
                  <td className="py-2 text-ink-secondary">{c.startedAt}</td>
                  <td className="py-2 text-2xs text-ink">{c.model}</td>
                  <td className="py-2 text-ink-secondary">{c.messageCount} 条 · {(c.costCents / 100).toFixed(2)} 元</td>
                  <td className="py-2"><Badge tone={c.type === 'chat' ? 'gold' : 'neutral'}>{c.type === 'chat' ? '追问对话' : '单次生成'}</Badge></td>
                  <td className="py-2 text-2xs">
                    <button className="text-green hover:underline" onClick={(e) => { e.stopPropagation(); selectRow(c.id) }}>{openId === c.id ? '收起' : '查看'}</button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="py-6 text-center text-2xs text-ink-muted">没有符合条件的会话，请调整筛选条件</td></tr>
              )}
            </tbody>
          </table>
        </Card>

        {/* 会话详情：flex 纵向布局，让空态提示在剩余空间垂直居中填充，与左侧列表卡高度平衡 */}
        <Card bordered className="flex flex-col">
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
              {/* 多轮消息气泡（代表性节选）：敏感数据查看已由页面访问记审计 */}
              <div className="pt-3 mt-3 border-t border-line-soft">
                <div className="text-2xs text-ink-muted mb-2">
                  对话内容{opened.messages.length < opened.messageCount ? `（节选 ${opened.messages.length} 条 / 共 ${opened.messageCount} 条）` : ''}
                </div>
                <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                  {opened.messages.map((m, i) => <MessageBubble key={i} msg={m} />)}
                </div>
              </div>
            </div>
          ) : (
            /* 空态：占满剩余空间并水平垂直居中，避免卡片下半部大片空白 */
            <div className="flex-1 flex items-center justify-center py-8">
              <p className="text-2xs text-ink-muted">选择左侧会话查看详情</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
