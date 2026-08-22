// ============================================================
// 文件作用：管理端配置管理（模型/订阅/排盘默认规则/提示词模板 多 Tab）
// 使用方：  路由 /admin/config
// 对外暴露：<AdminConfig>
// 纪律：    全中文；Tab 当前项底部绿色横条（两样原则：横条 + 字色 + 字重）；paper-card 配置卡；
//           保存配置属危险操作（改配置）——走 ConfirmModal 二次确认 + 必填原因写入审计
// ============================================================

import { useState } from 'react'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input, Select } from '../../components/ui/Input'
import { ConfirmModal } from '../../components/ui/ConfirmModal'
import { toast } from '../../components/ui/Toast'
import { adminConfig, langLabelZh } from '../../mocks/adminConfig'

const TABS = [
  { key: 'model', label: 'AI 模型' },
  { key: 'subscription', label: '订阅定价' },
  { key: 'chart', label: '排盘默认规则' },
  { key: 'prompt', label: '提示词模板（五语言）' },
] as const
type TabKey = typeof TABS[number]['key']

/** 分 → 元 的展示换算（保留两位小数） */
function centsToYuan(cents: number): string {
  return (cents / 100).toFixed(2)
}

export function AdminConfig() {
  const [tab, setTab] = useState<TabKey>('model')
  // 保存配置二次确认弹窗（必填原因写入审计）
  const [confirmOpen, setConfirmOpen] = useState(false)
  // 定价受控：用于"分 → 元"即时换算预览
  const [monthlyCents, setMonthlyCents] = useState(adminConfig.subscription.monthlyCents)
  const [yearlyCents, setYearlyCents] = useState(adminConfig.subscription.yearlyCents)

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
              <div key={m.key} className="flex items-center justify-between gap-4 paper-card p-3">
                {/* 左侧：模型名 + 权重摘要；min-w-0 防止长模型名把右侧控制组挤出 */}
                <div className="min-w-0">
                  <div className="text-base text-ink">{m.label}</div>
                  <div className="text-2xs text-ink-secondary">权重 {m.weight}%</div>
                </div>
                {/* 右侧控制组固定宽不参与挤压：复选框 + 「启用」横排 + 带 % 后缀的权重输入框 */}
                <div className="flex items-center gap-4 shrink-0">
                  <label className="flex items-center gap-1.5 whitespace-nowrap cursor-pointer text-2xs text-ink-secondary">
                    <input type="checkbox" defaultChecked={m.enabled} aria-label={`启用 ${m.label}`} className="accent-green" />启用
                  </label>
                  {/* 权重输入补无障碍标签（屏幕阅读器可感知这是哪个模型的权重）；% 作框内后缀 */}
                  <div className="relative w-24">
                    <Input type="number" defaultValue={m.weight} aria-label={`${m.label} 路由权重（%）`} className="pr-7" />
                    <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-2xs text-ink-muted">%</span>
                  </div>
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
            <div>
              <Input label="月订阅（分）" type="number" value={monthlyCents} onChange={(e) => setMonthlyCents(Number(e.target.value))} helperText="100 分 = 1 元" />
              {/* 即时换算预览：录入"分"的同时看到用户端呈现的"元"价格，防止口径录错 */}
              <p className="mt-1 text-2xs text-green font-bold">即 ¥{centsToYuan(monthlyCents)} / 月</p>
            </div>
            <div>
              <Input label="年订阅（分）" type="number" value={yearlyCents} onChange={(e) => setYearlyCents(Number(e.target.value))} />
              <p className="mt-1 text-2xs text-green font-bold">即 ¥{centsToYuan(yearlyCents)} / 年</p>
            </div>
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
                {/* 语言键统一以中文名展示，不出现英文标签 */}
                <div className="text-2xs text-ink-secondary mb-1">{langLabelZh[lang] ?? lang}</div>
                <textarea defaultValue={text} rows={3} aria-label={`${langLabelZh[lang] ?? lang}提示词模板`} className="w-full bg-paper-soft border border-line-soft rounded-md p-2 text-base text-ink focus:border-green focus:outline-none resize-y transition-colors" />
              </div>
            ))}
          </div>
        </Card>
      )}

      <div className="mt-4 text-right">
        {/* 改配置为危险操作：先二次确认并填写原因，再提示已记审计 */}
        <Button variant="primary" onClick={() => setConfirmOpen(true)}>保存配置</Button>
      </div>

      <ConfirmModal
        open={confirmOpen}
        title="保存配置"
        description="确认保存当前配置？模型路由 / 定价 / 默认规则的变更将影响全部用户；操作与原因将记入审计日志。"
        confirmText="确认保存"
        requireReason
        danger
        onConfirm={(reason) => {
          toast.success(`配置已保存，审计已记：${reason}`)
          setConfirmOpen(false)
        }}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  )
}
