// ============================================================
// 文件作用：管理端排盘管理（所有用户排盘 + 规则筛选 + 详情展开 + 导出）
// 使用方：  路由 /admin/charts
// 对外暴露：<AdminCharts>
// 纪律：    全中文；筛选受控接活（前端过滤，查询/重置两态）；支持 ?user= 预筛（用户管理跳入）；
//           「查看」展开行内详情（四柱示意 + 规则快照）；导出为占位反馈、措辞中性
// ============================================================

import { Fragment, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Select } from '../../components/ui/Input'
import { toast } from '../../components/ui/Toast'
import { adminCharts, adminChartDetails } from '../../mocks/adminCharts'

const ziShiLabel = { yezishi: '夜子时', chuantong: '传统古法' } as const
const nianJieLabel = { lichun: '立春', chunjie: '春节', yuandan: '元旦' } as const
const yueJieLabel = { jieqi: '节气', nongli: '农历月首' } as const

// 筛选条件形状（all = 不限）
interface ChartFilter {
  user: string
  ziShi: string
  nianJie: string
  yueJie: string
}
const EMPTY_FILTER: ChartFilter = { user: 'all', ziShi: 'all', nianJie: 'all', yueJie: 'all' }

export function AdminCharts() {
  // 用户管理页「排盘记录」跳入时携带 ?user=<email>，用于预筛
  const [searchParams] = useSearchParams()
  const presetUser = searchParams.get('user') ?? 'all'

  // 草稿态（下拉即时反映）与应用态（点「查询」才生效）分离，行为与传统后台一致
  const [draft, setDraft] = useState<ChartFilter>({ ...EMPTY_FILTER, user: presetUser })
  const [applied, setApplied] = useState<ChartFilter>({ ...EMPTY_FILTER, user: presetUser })
  // 当前展开详情的盘面 ID
  const [expandedId, setExpandedId] = useState<string | null>(null)

  // 用户下拉选项从数据派生（不再手写死选项）
  const userOptions = useMemo(() => {
    const seen = new Map<string, string>()
    adminCharts.forEach((c) => { if (!seen.has(c.ownerEmail)) seen.set(c.ownerEmail, c.ownerName) })
    return [{ value: 'all', label: '全部用户' }, ...[...seen.entries()].map(([email, name]) => ({ value: email, label: `${name}（${email}）` }))]
  }, [])

  // 前端过滤：按应用态筛选
  const filtered = useMemo(() => adminCharts.filter((c) => {
    if (applied.user !== 'all' && c.ownerEmail !== applied.user) return false
    if (applied.ziShi !== 'all' && c.rules.ziShi !== applied.ziShi) return false
    if (applied.nianJie !== 'all' && c.rules.nianJie !== applied.nianJie) return false
    if (applied.yueJie !== 'all' && c.rules.yueJie !== applied.yueJie) return false
    return true
  }), [applied])

  /** 应用草稿筛选并反馈条数 */
  function applyFilter() {
    setApplied({ ...draft })
    setExpandedId(null)
  }

  /** 重置为全部 */
  function resetFilter() {
    setDraft({ ...EMPTY_FILTER })
    setApplied({ ...EMPTY_FILTER })
    setExpandedId(null)
  }

  const detail = expandedId ? adminChartDetails[expandedId] : null

  return (
    <div>
      <h1 className="page-title text-ink mb-1">排盘管理</h1>
      <p className="text-base text-ink-secondary mb-5">所有用户排盘记录；按用户 / 时间 / 排盘规则筛选；详情含完整规则快照</p>

      {/* 筛选条（受控；?user= 预筛时在标题下有提示） */}
      <Card className="mb-4">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <Select label="用户" options={userOptions} value={draft.user} onChange={(e) => setDraft({ ...draft, user: e.target.value })} />
          <Select label="子时流派" options={[{ value: 'all', label: '全部' }, { value: 'yezishi', label: '夜子时' }, { value: 'chuantong', label: '传统古法' }]} value={draft.ziShi} onChange={(e) => setDraft({ ...draft, ziShi: e.target.value })} />
          <Select label="年界" options={[{ value: 'all', label: '全部' }, { value: 'lichun', label: '立春' }, { value: 'chunjie', label: '春节' }, { value: 'yuandan', label: '元旦' }]} value={draft.nianJie} onChange={(e) => setDraft({ ...draft, nianJie: e.target.value })} />
          <Select label="月界" options={[{ value: 'all', label: '全部' }, { value: 'jieqi', label: '节气' }, { value: 'nongli', label: '农历月首' }]} value={draft.yueJie} onChange={(e) => setDraft({ ...draft, yueJie: e.target.value })} />
          <div className="flex items-end gap-2">
            <Button variant="primary" onClick={applyFilter}>查询</Button>
            <Button variant="ghost" onClick={resetFilter}>重置</Button>
          </div>
        </div>
      </Card>

      {applied.user !== 'all' && (
        <p className="mb-3 text-2xs text-ink-secondary">已按用户预筛：<span className="text-ink">{applied.user}</span>（可重置后查看全部）</p>
      )}

      <Card bordered padding="md">
        <div className="section-heading">
          <h2 className="section-title">列表（共 {filtered.length} 条）</h2>
          {/* 导出占位：措辞中性，如实说明接入后端后可用 */}
          <Button variant="secondary" size="sm" onClick={() => toast.info('导出功能接入后端后可用（原型占位）')}>导出 JSON</Button>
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
            {filtered.map((c) => (
              <Fragment key={c.id}>
                <tr className={`border-b border-line-soft hover:bg-paper-sunk ${expandedId === c.id ? 'bg-green-soft' : ''}`}>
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
                    <button className="text-green hover:underline" onClick={() => setExpandedId(expandedId === c.id ? null : c.id)} aria-expanded={expandedId === c.id}>{expandedId === c.id ? '收起' : '查看'}</button>
                    <button className="ml-3 text-green hover:underline" onClick={() => toast.info('单条导出接入后端后可用（原型占位）')}>导出</button>
                  </td>
                </tr>
                {/* 展开详情行：四柱结果示意 + 规则快照 */}
                {expandedId === c.id && detail && (
                  <tr className="border-b border-line-soft bg-paper-sunk">
                    <td colSpan={7} className="py-3 px-2">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <div>
                          <div className="text-2xs text-ink-secondary mb-2">四柱结果（示意）</div>
                          <div className="grid grid-cols-4 gap-2">
                            {detail.pillars.map((p) => (
                              <div key={p.label} className="bg-paper-soft border border-line-soft rounded-md p-2 text-center">
                                <div className="text-3xs text-ink-muted mb-1">{p.label}</div>
                                <div className="serif-title text-xl text-ink leading-tight">{p.stem}<br />{p.branch}</div>
                                <div className="text-3xs text-ink-muted mt-1">{p.wuxing}</div>
                              </div>
                            ))}
                          </div>
                          <div className="mt-2 text-3xs text-ink-muted">日主：<span className="text-ink font-bold">{c.dayMaster}</span> · 喜用神流派：{c.xiYongShenSchool}</div>
                        </div>
                        <div>
                          <div className="text-2xs text-ink-secondary mb-2">规则快照</div>
                          <ul className="text-2xs text-ink-secondary space-y-1">
                            <li>子时换日流派：{ziShiLabel[c.rules.ziShi]}</li>
                            <li>年干支界线：{nianJieLabel[c.rules.nianJie]}</li>
                            <li>月干支界线：{yueJieLabel[c.rules.yueJie]}</li>
                            <li>真太阳时校正：{c.rules.trueSolarTime ? `启用（${detail.snapshot.trueSolarOffset}）` : '未启用'}</li>
                            <li>引擎版本：{detail.snapshot.engineVersion}</li>
                            <li>快照生成：{detail.snapshot.generatedAt}</li>
                          </ul>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="py-6 text-center text-2xs text-ink-muted">没有符合条件的排盘记录，请调整筛选条件</td></tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  )
}
