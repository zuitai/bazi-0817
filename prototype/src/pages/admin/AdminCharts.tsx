// ============================================================
// 文件作用：管理端排盘管理（所有用户排盘 + 规则筛选 + 详情 + 导出）
// 使用方：  路由 /admin/charts
// 对外暴露：<AdminCharts>
// 纪律：    全中文；规则筛选卡 paper-card；日主徽标绿色
// ============================================================

import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Select } from '../../components/ui/Input'
import { toast } from '../../components/ui/Toast'
import { adminCharts } from '../../mocks/adminCharts'

const ziShiLabel = { yezishi: '夜子时', chuantong: '传统古法' } as const
const nianJieLabel = { lichun: '立春', chunjie: '春节', yuandan: '元旦' } as const
const yueJieLabel = { jieqi: '节气', nongli: '农历月首' } as const

export function AdminCharts() {
  return (
    <div>
      <h1 className="page-title text-ink mb-1">排盘管理</h1>
      <p className="text-base text-ink-secondary mb-5">所有用户排盘记录；按用户 / 时间 / 排盘规则筛选；详情含完整规则快照</p>

      {/* 筛选条 */}
      <Card className="mb-4">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <Select label="用户" options={[{ value: 'all', label: '全部用户' }, { value: 'demo', label: 'demo@bazi.local' }]} defaultValue="all" />
          <Select label="子时流派" options={[{ value: 'all', label: '全部' }, { value: 'yezishi', label: '夜子时' }, { value: 'chuantong', label: '传统古法' }]} defaultValue="all" />
          <Select label="年界" options={[{ value: 'all', label: '全部' }, { value: 'lichun', label: '立春' }, { value: 'chunjie', label: '春节' }, { value: 'yuandan', label: '元旦' }]} defaultValue="all" />
          <Select label="月界" options={[{ value: 'all', label: '全部' }, { value: 'jieqi', label: '节气' }, { value: 'nongli', label: '农历月首' }]} defaultValue="all" />
          <div className="flex items-end gap-2">
            <Button variant="primary">查询</Button>
            <Button variant="ghost">重置</Button>
          </div>
        </div>
      </Card>

      <Card bordered padding="md">
        <div className="section-heading">
          <h2 className="section-title">列表（共 {adminCharts.length} 条）</h2>
          <Button variant="secondary" size="sm" onClick={() => toast.success('已导出 JSON（原型占位）')}>导出 JSON</Button>
        </div>
        <table className="w-full text-base">
          <thead>
            <tr className="text-left border-b border-line-soft">
              <th className="py-2 text-2xs text-ink-secondary">盘面 ID</th>
              <th className="py-2 text-2xs text-ink-secondary">所属用户</th>
              <th className="py-2 text-2xs text-ink-secondary">创建时间</th>
              <th className="py-2 text-2xs text-ink-secondary">日主</th>
              <th className="py-2 text-2xs text-ink-secondary">流派</th>
              <th className="py-2 text-2xs text-ink-secondary">规则快照</th>
              <th className="py-2 text-2xs text-ink-secondary">操作</th>
            </tr>
          </thead>
          <tbody>
            {adminCharts.map((c) => (
              <tr key={c.id} className="border-b border-line-soft last:border-0 hover:bg-paper-sunk">
                <td className="py-2 text-ink font-mono text-2xs">{c.id}</td>
                <td className="py-2 text-ink-secondary">{c.ownerName}<br /><span className="text-3xs text-ink-muted">{c.ownerEmail}</span></td>
                <td className="py-2 text-ink-secondary">{c.createdAt}</td>
                <td className="py-2"><span className="meta-state">{c.dayMaster}</span></td>
                <td className="py-2 text-ink-secondary">{c.xiYongShenSchool}</td>
                <td className="py-2 text-2xs text-ink-secondary">
                  <div>{ziShiLabel[c.rules.ziShi]} · {nianJieLabel[c.rules.nianJie]} · {yueJieLabel[c.rules.yueJie]}</div>
                  <div className="text-3xs text-ink-muted">{c.rules.trueSolarTime ? '真太阳时: 开' : '真太阳时: 关'}</div>
                </td>
                <td className="py-2 text-2xs">
                  <button className="text-green hover:underline">查看</button>
                  <button className="ml-3 text-green hover:underline">导出</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  )
}
