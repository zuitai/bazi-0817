// ============================================================
// 文件作用：管理端内容管理（学习中心文章 / 名人命盘 CRUD + 多语言 Tab）
// 使用方：  路由 /admin/content
// 对外暴露：<AdminContent>
// 纪律：    全中文；切换钮绿色当前项；paper-card 列表 + 多语言示意卡
// ============================================================

import { useState } from 'react'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { toast } from '../../components/ui/Toast'
import { adminArticles, adminCelebrities } from '../../mocks/adminContent'

const LANGS = [
  { code: 'zh-Hans', label: '简体中文' },
  { code: 'zh-Hant', label: '繁體中文' },
  { code: 'en', label: 'English' },
  { code: 'ja', label: '日本語' },
  { code: 'ko', label: '한국어' },
]

export function AdminContent() {
  const [kind, setKind] = useState<'article' | 'celebrity'>('article')
  const items = kind === 'article' ? adminArticles : adminCelebrities

  return (
    <div>
      <h1 className="page-title text-ink mb-1">内容管理</h1>
      <p className="text-base text-ink-secondary mb-5">学习中心文章 / 名人命盘 CRUD；多语言字段；发布前校验</p>

      <div className="flex gap-2 mb-4 items-center">
        <Button variant={kind === 'article' ? 'primary' : 'secondary'} size="sm" onClick={() => setKind('article')}>学习中心文章</Button>
        <Button variant={kind === 'celebrity' ? 'primary' : 'secondary'} size="sm" onClick={() => setKind('celebrity')}>名人命盘</Button>
        <div className="ml-auto">
          <Button variant="primary" size="sm" onClick={() => toast.success('新建表单已展开（原型占位）')}>+ 新建</Button>
        </div>
      </div>

      <Card bordered padding="md">
        <table className="w-full text-base">
          <thead>
            <tr className="text-left border-b border-line-soft">
              <th className="py-2 text-2xs text-ink-secondary">Slug</th>
              <th className="py-2 text-2xs text-ink-secondary">{kind === 'article' ? '标题' : '姓名'}</th>
              <th className="py-2 text-2xs text-ink-secondary">{kind === 'article' ? '分类' : '校验'}</th>
              <th className="py-2 text-2xs text-ink-secondary">状态</th>
              <th className="py-2 text-2xs text-ink-secondary">更新时间</th>
              <th className="py-2 text-2xs text-ink-secondary">操作</th>
            </tr>
          </thead>
          <tbody>
            {items.map((it) => {
              const isCelebrity = kind === 'celebrity'
              const displayName = isCelebrity ? (it as any).name as string : (it as any).title as string
              const category = isCelebrity
                ? ((it as any).verified ? '已校验' : '待校验')
                : (it as any).category as string
              return (
                <tr key={it.slug} className="border-b border-line-soft last:border-0">
                  <td className="py-2 text-ink font-mono text-2xs">{it.slug}</td>
                  <td className="py-2 text-ink">{displayName}</td>
                  <td className="py-2 text-ink-secondary">{category}</td>
                  <td className="py-2"><Badge tone={it.status === '已发布' ? 'good-soft' : 'warn'}>{it.status}</Badge></td>
                  <td className="py-2 text-ink-secondary">{it.updatedAt}</td>
                  <td className="py-2 text-2xs">
                    <button className="text-green hover:underline">编辑</button>
                    <button className="ml-3 text-green hover:underline">预览</button>
                    <button className="ml-3 text-red hover:underline">下架</button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </Card>

      {/* 多语言字段 Tab 示意 */}
      <Card bordered padding="lg" className="mt-4">
        <h2 className="section-title mb-3">多语言字段（编辑示意）</h2>
        <div className="flex flex-wrap gap-2 mb-3">
          {LANGS.map((l) => (
            <button key={l.code} className="px-3 py-1 text-2xs rounded-full border border-line-soft bg-paper-soft hover:border-green-line hover:text-green transition-colors">
              {l.label}
            </button>
          ))}
        </div>
        <div className="bg-paper-sunk border border-line-soft rounded-md p-3">
          <div className="text-2xs text-ink-secondary mb-1">标题 / 正文 / 摘要（按当前语言切换）</div>
          <p className="text-base text-ink">示例：天干地支基础 · 从十个天干开始…</p>
        </div>
        <div className="mt-3 flex items-center gap-2 text-2xs text-ink-secondary">
          <span>发布前校验：</span>
          <Badge tone="good-soft">五语言全填</Badge>
          <Badge tone="good-soft">链接合法</Badge>
          <Badge tone={kind === 'celebrity' ? 'good-soft' : 'neutral'}>{kind === 'celebrity' ? '四柱已实算' : '不要求'}</Badge>
        </div>
      </Card>
    </div>
  )
}
