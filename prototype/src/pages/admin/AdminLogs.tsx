// ============================================================
// 文件作用：管理端日志查看（审计/操作/系统错误 三 Tab + 中文筛选 + 中文导出）
// 使用方：  路由 /admin/logs
// 对外暴露：<AdminLogs>
// 注：UI 规范 §7 铁律——所有标签/动作/对象/状态/筛选/导出表头一律中文，不出现英文标签
// ============================================================

import { useMemo, useState } from 'react'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Select } from '../../components/ui/Input'
import { toast } from '../../components/ui/Toast'
import { adminLogs } from '../../mocks/adminLogs'

const TABS = [
  { key: 'all', label: '全部' },
  { key: '审计', label: '审计' },
  { key: '操作', label: '操作' },
  { key: '系统错误', label: '系统错误' },
] as const

const resultTone = { 成功: 'good-soft', 失败: 'bad-soft', 告警: 'warn' } as const

export function AdminLogs() {
  const [tab, setTab] = useState<typeof TABS[number]['key']>('all')
  const filtered = useMemo(() => tab === 'all' ? adminLogs : adminLogs.filter((l) => l.category === tab), [tab])

  return (
    <div>
      <h1 className="page-title text-ink mb-1">日志查看</h1>
      <p className="text-base text-ink-secondary mb-5">审计 / 操作 / 系统错误日志统一只读查看；全中文筛选与导出</p>

      {/* Tab */}
      <div className="flex gap-2 mb-4 border-b border-line-soft">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`relative px-4 py-2 text-base transition-colors ${tab === t.key ? 'text-green font-bold' : 'text-ink-secondary hover:text-ink'}`}
          >
            {t.label}
            {tab === t.key && <span className="absolute left-0 right-0 bottom-[-1px] h-[3px] bg-green rounded-t-full" />}
          </button>
        ))}
      </div>

      {/* 筛选条（中文） */}
      <Card className="mb-4">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <Select label="操作人" options={[{ value: 'all', label: '全部' }, { value: 'owner', label: 'owner@bazi.local' }, { value: 'system', label: 'system' }]} defaultValue="all" />
          <Select label="时间范围" options={[{ value: 'today', label: '今日' }, { value: 'week', label: '近 7 天' }, { value: 'month', label: '近 30 天' }]} defaultValue="today" />
          <Select label="动作类型" options={[{ value: 'all', label: '全部' }, { value: 'ban', label: '封禁' }, { value: 'view', label: '查看敏感数据' }, { value: 'refund', label: '退款' }, { value: 'config', label: '改配置' }]} defaultValue="all" />
          <Select label="对象" options={[{ value: 'all', label: '全部' }, { value: 'user', label: '用户' }, { value: 'chart', label: '盘面' }, { value: 'conversation', label: '对话' }, { value: 'order', label: '订单' }]} defaultValue="all" />
          <div className="flex items-end gap-2">
            <Button variant="primary">查询</Button>
            <Button variant="ghost">重置</Button>
          </div>
        </div>
      </Card>

      {/* 表格 */}
      <Card bordered padding="md">
        <div className="section-heading">
          <h2 className="section-title">日志列表（{filtered.length} 条）</h2>
          <Button variant="secondary" size="sm" onClick={() => toast.success('已导出 CSV（中文表头，原型占位）')}>导出</Button>
        </div>
        <table className="w-full text-base">
          <thead>
            <tr className="text-left border-b border-line-soft">
              <th className="py-2 text-2xs text-ink-secondary">时间</th>
              <th className="py-2 text-2xs text-ink-secondary">操作人</th>
              <th className="py-2 text-2xs text-ink-secondary">动作</th>
              <th className="py-2 text-2xs text-ink-secondary">对象</th>
              <th className="py-2 text-2xs text-ink-secondary">结果</th>
              <th className="py-2 text-2xs text-ink-secondary">分类</th>
              <th className="py-2 text-2xs text-ink-secondary">详情</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((l) => (
              <tr key={l.id} className="border-b border-line-soft last:border-0">
                <td className="py-2 text-ink-secondary font-mono text-2xs">{l.timestamp}</td>
                <td className="py-2 text-ink-secondary">{l.operator}</td>
                <td className="py-2 text-ink">{l.action}</td>
                <td className="py-2 text-ink-secondary">{l.target}</td>
                <td className="py-2"><Badge tone={resultTone[l.result]}>{l.result}</Badge></td>
                <td className="py-2"><Badge tone={l.category === '系统错误' ? 'danger' : l.category === '审计' ? 'gold' : 'neutral'}>{l.category}</Badge></td>
                <td className="py-2 text-2xs text-ink-secondary max-w-md">{l.detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  )
}
