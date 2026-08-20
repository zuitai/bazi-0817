// ============================================================
// 文件作用：管理端配置管理（模型/订阅/排盘默认规则/提示词模板 多 Tab）
// 使用方：  路由 /admin/config
// 对外暴露：<AdminConfig>
// 纪律：    全中文；Tab 当前项底部绿色横条（两样原则：横条 + 字色 + 字重）；paper-card 配置卡
// ============================================================

import { useState } from 'react'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input, Select } from '../../components/ui/Input'
import { toast } from '../../components/ui/Toast'
import { adminConfig } from '../../mocks/adminConfig'

const TABS = [
  { key: 'model', label: 'AI 模型' },
  { key: 'subscription', label: '订阅定价' },
  { key: 'chart', label: '排盘默认规则' },
  { key: 'prompt', label: '提示词模板（五语言）' },
] as const
type TabKey = typeof TABS[number]['key']

export function AdminConfig() {
  const [tab, setTab] = useState<TabKey>('model')

  return (
    <div>
      <h1 className="page-title text-ink mb-1">配置管理</h1>
      <p className="text-base text-ink-secondary mb-5">模型开关与路由 / 订阅定价 / 排盘默认规则 / 提示词模板</p>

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

      {tab === 'model' && (
        <Card bordered padding="lg">
          <h2 className="section-title mb-3">AI 模型路由</h2>
          <div className="space-y-3">
            {adminConfig.model.map((m) => (
              <div key={m.key} className="flex items-center justify-between paper-card p-3">
                <div>
                  <div className="text-base text-ink">{m.label}</div>
                  <div className="text-2xs text-ink-secondary">权重 {m.weight}%</div>
                </div>
                <div className="flex items-center gap-3">
                  <label className="text-2xs text-ink-secondary">
                    <input type="checkbox" defaultChecked={m.enabled} className="accent-green mr-1" />启用
                  </label>
                  <Input type="number" defaultValue={m.weight} className="w-20" />
                  <span className="text-2xs text-ink-muted">%</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {tab === 'subscription' && (
        <Card bordered padding="lg">
          <h2 className="section-title mb-3">订阅定价</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <Input label="月订阅（分）" type="number" defaultValue={adminConfig.subscription.monthlyCents} helperText="100 分 = 1 元" />
            <Input label="年订阅（分）" type="number" defaultValue={adminConfig.subscription.yearlyCents} />
          </div>
          <Input label="币种" defaultValue={adminConfig.subscription.currency} className="mb-4" />
          <div className="bg-gold-soft border border-gold-line rounded-md p-3 text-2xs text-gold-text leading-relaxed">{adminConfig.subscription.paywallNotice}</div>
        </Card>
      )}

      {tab === 'chart' && (
        <Card bordered padding="lg">
          <h2 className="section-title mb-3">排盘默认规则</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select label="子时换日流派（默认）" options={[{ value: 'yezishi', label: '夜子时' }, { value: 'chuantong', label: '传统古法' }]} defaultValue={adminConfig.chartDefaults.ziShi} />
            <Select label="年干支界线（默认）" options={[{ value: 'lichun', label: '立春' }, { value: 'chunjie', label: '春节' }, { value: 'yuandan', label: '元旦' }]} defaultValue={adminConfig.chartDefaults.nianJie} />
            <Select label="月干支界线（默认）" options={[{ value: 'jieqi', label: '节气' }, { value: 'nongli', label: '农历月首' }]} defaultValue={adminConfig.chartDefaults.yueJie} />
            <Select label="喜用神流派（默认）" options={[{ value: 'fuyi', label: '扶抑法' }, { value: 'tiaohou', label: '调候法' }, { value: 'zonghe', label: '综合派' }]} defaultValue={adminConfig.chartDefaults.xiYongShenSchool} />
          </div>
          <label className="flex items-center gap-2 mt-3 text-base text-ink">
            <input type="checkbox" defaultChecked={adminConfig.chartDefaults.trueSolarTime} className="accent-green" />
            默认启用真太阳时校正
          </label>
        </Card>
      )}

      {tab === 'prompt' && (
        <Card bordered padding="lg">
          <h2 className="section-title mb-3">提示词模板（五语言）</h2>
          <div className="space-y-3">
            {Object.entries(adminConfig.promptTemplates).map(([lang, text]) => (
              <div key={lang} className="paper-card p-3">
                <div className="text-2xs text-ink-secondary mb-1">{lang}</div>
                <textarea defaultValue={text} rows={3} className="w-full bg-paper-soft border border-line-soft rounded-md p-2 text-base text-ink focus:border-green focus:outline-none resize-y transition-colors" />
              </div>
            ))}
          </div>
        </Card>
      )}

      <div className="mt-4 text-right">
        <Button variant="primary" onClick={() => toast.success('配置已保存（原型占位）')}>保存配置</Button>
      </div>
    </div>
  )
}
