// ============================================================
// 文件作用：管理端内容管理（学习中心文章 / 名人命盘 CRUD + 多语言 Tab）
// 使用方：  路由 /admin/content
// 对外暴露：<AdminContent>
// 纪律：    全中文；编辑 / 新建真实展开示意编辑卡；预览给反馈；下架走 ConfirmModal（危险操作）；
//           多语言 Tab 受控切换示例文案；列表渲染用联合类型守卫收窄，不用 as any
// ============================================================

import { useState } from 'react'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { ConfirmModal } from '../../components/ui/ConfirmModal'
import { toast } from '../../components/ui/Toast'
import { adminArticles, adminCelebrities } from '../../mocks/adminContent'
import { langLabelZh } from '../../mocks/adminConfig'

// 五语言键沿用全局中文映射单源（mocks/adminConfig.ts），管理端界面不出现英文标签
const LANGS = [
  { code: 'zh-Hans' },
  { code: 'zh-Hant' },
  { code: 'en' },
  { code: 'ja' },
  { code: 'ko' },
] as const
type LangCode = typeof LANGS[number]['code']

/** 语言键 → 中文展示名（从共享映射取） */
function langName(code: LangCode): string {
  return langLabelZh[code] ?? code
}

// 文章项形状
interface ArticleItem {
  slug: string
  title: string
  category: string
  status: string
  updatedAt: string
}
// 名人项形状
interface CelebrityItem {
  slug: string
  name: string
  verified: boolean
  status: string
  updatedAt: string
}
type ContentItem = ArticleItem | CelebrityItem

/** 类型守卫：名人项含 name 字段（替代 as any 断言） */
function isCelebrityItem(it: ContentItem): it is CelebrityItem {
  return 'name' in it
}

// 多语言示例文案（受控切换演示：不同语言键对应不同文本）
const LANG_SAMPLES: Record<LangCode, string> = {
  'zh-Hans': '天干地支基础 · 从十个天干与十二地支的配对讲起……',
  'zh-Hant': '天干地支基礎 · 從十個天干與十二地支的配對講起……',
  en: 'Stems and Branches Basics · starting from pairing the ten stems with twelve branches…',
  ja: '十干十二支の基礎 · 十干と十二支の組み合わせから解説します……',
  ko: '천간지지 기초 · 열 천간과 열두 지지의 짝꿍부터 설명합니다……',
}

export function AdminContent() {
  const [kind, setKind] = useState<'article' | 'celebrity'>('article')
  // 示意编辑卡状态：编辑既有条目或新建空白
  const [editor, setEditor] = useState<{ mode: 'edit' | 'new'; slug: string } | null>(null)
  // 多语言 Tab 当前语言（受控，切换即换示例文案）
  const [langTab, setLangTab] = useState<LangCode>('zh-Hans')
  // 下架二次确认弹窗
  const [takingDown, setTakingDown] = useState<{ slug: string; displayName: string } | null>(null)

  const items: ContentItem[] = kind === 'article' ? adminArticles : adminCelebrities
  /** 当前编辑中的条目（编辑态才有） */
  const editing = editor?.mode === 'edit' ? items.find((it) => it.slug === editor.slug) : null

  /** 「+ 新建」：真实展开空白编辑卡并滚动到位 */
  function openNew() {
    setEditor({ mode: 'new', slug: '' })
    setTimeout(() => document.getElementById('content-editor-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0)
  }

  return (
    <div>
      <h1 className="page-title text-ink mb-1">内容管理</h1>
      <p className="text-base text-ink-secondary mb-5">学习中心文章 / 名人命盘 CRUD；多语言字段；发布前校验</p>

      <div className="flex gap-2 mb-4 items-center">
        <Button variant={kind === 'article' ? 'primary' : 'secondary'} size="sm" onClick={() => { setKind('article'); setEditor(null) }}>学习中心文章</Button>
        <Button variant={kind === 'celebrity' ? 'primary' : 'secondary'} size="sm" onClick={() => { setKind('celebrity'); setEditor(null) }}>名人命盘</Button>
        <div className="ml-auto">
          {/* 新建：真实展开下方编辑卡（不再假 toast） */}
          <Button variant="primary" size="sm" onClick={openNew}>+ 新建</Button>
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
              const displayName = isCelebrityItem(it) ? it.name : it.title
              const category = isCelebrityItem(it) ? (it.verified ? '已校验' : '待校验') : it.category
              return (
                <tr key={it.slug} className={`border-b border-line-soft last:border-0 ${editor?.mode === 'edit' && editor.slug === it.slug ? 'bg-green-soft' : ''}`}>
                  <td className="py-2 text-ink font-mono text-2xs">{it.slug}</td>
                  <td className="py-2 text-ink">{displayName}</td>
                  <td className="py-2 text-ink-secondary">{category}</td>
                  <td className="py-2"><Badge tone={it.status === '已发布' ? 'good-soft' : 'warn'}>{it.status}</Badge></td>
                  <td className="py-2 text-ink-secondary">{it.updatedAt}</td>
                  <td className="py-2 text-2xs">
                    <button className="text-green hover:underline" onClick={() => setEditor({ mode: 'edit', slug: it.slug })}>编辑</button>
                    <button className="ml-3 text-green hover:underline" onClick={() => toast.info(`预览「${displayName}」：正式版将在新窗口打开已发布内容（原型占位）`)}>预览</button>
                    <button className="ml-3 text-red hover:underline" onClick={() => setTakingDown({ slug: it.slug, displayName })}>下架</button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </Card>

      {/* 示意编辑卡（「编辑」展开既有条目、「+ 新建」展开空白） */}
      {editor && (
        <Card bordered padding="lg" className="mt-4" >
          <div id="content-editor-card">
            <div className="flex items-center justify-between mb-3">
              <h2 className="section-title">{editor.mode === 'new' ? `新建${kind === 'article' ? '文章' : '名人命盘'}` : `编辑：${editing && (isCelebrityItem(editing) ? editing.name : editing.title)}`}</h2>
              <Button variant="ghost" size="sm" onClick={() => setEditor(null)}>关闭</Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
              <Input label={kind === 'article' ? '标题' : '姓名'} placeholder={editor.mode === 'new' ? '请输入' : undefined} defaultValue={editing ? (isCelebrityItem(editing) ? editing.name : editing.title) : ''} aria-label={kind === 'article' ? '文章标题' : '名人姓名'} />
              <Input label="Slug（URL 标识）" defaultValue={editing?.slug ?? ''} readOnly={editor.mode === 'edit'} helperText={editor.mode === 'new' ? '小写字母与连字符，如 tiangan-dizhi' : '已发布条目不可修改 slug'} aria-label="Slug" />
            </div>
            {/* 五语言字段分 Tab（受控切换）；选中态统一为绿字 + 底部 3px 绿条 + 700（UI 规范 §1） */}
            <div className="flex gap-2 mb-2 border-b border-line-soft">
              {LANGS.map((l) => (
                <button
                  key={l.code}
                  onClick={() => setLangTab(l.code)}
                  aria-pressed={langTab === l.code}
                  className={`relative px-3 py-1 text-2xs transition-colors ${langTab === l.code ? 'text-green font-bold' : 'text-ink-secondary hover:text-green'}`}
                >
                  {langName(l.code)}
                  {langTab === l.code && <span className="absolute left-0 right-0 bottom-[-1px] h-[3px] bg-green rounded-t-full" />}
                </button>
              ))}
            </div>
            <textarea
              key={`${editor.slug ?? 'new'}-${langTab}`}
              rows={4}
              aria-label={`${langName(langTab)}正文`}
              placeholder={`填写${langName(langTab)}内容`}
              defaultValue={LANG_SAMPLES[langTab]}
              className="w-full bg-paper-soft border border-line-soft rounded-md p-3 text-base text-ink focus:border-green focus:outline-none resize-y transition-colors"
            />
            <div className="mt-3 flex items-center gap-2 text-2xs text-ink-secondary flex-wrap">
              <span>发布前校验：</span>
              <Badge tone="good-soft">五语言全填</Badge>
              <Badge tone="good-soft">链接合法</Badge>
              <Badge tone={kind === 'celebrity' ? 'good-soft' : 'neutral'}>{kind === 'celebrity' ? '四柱已实算' : '不要求'}</Badge>
            </div>
            <div className="mt-3 text-right">
              {/* 原型占位：仅本地示意，不落库；措辞如实 */}
              <Button variant="primary" size="sm" onClick={() => toast.success(editor.mode === 'new' ? '草稿已在本地示意保存（原型不落库，接入后端后生效）' : '修改已在本地示意保存（原型不落库，接入后端后生效）')}>保存草稿</Button>
            </div>
          </div>
        </Card>
      )}

      {/* 多语言字段示意（底部独立示意卡，随 Tab 切换文案） */}
      <Card bordered padding="lg" className="mt-4">
        <h2 className="section-title mb-3">多语言字段（编辑示意）</h2>
        <div className="flex gap-2 mb-3 border-b border-line-soft">
          {LANGS.map((l) => (
            <button
              key={l.code}
              onClick={() => setLangTab(l.code)}
              aria-pressed={langTab === l.code}
              className={`relative px-3 py-1 text-2xs transition-colors ${langTab === l.code ? 'text-green font-bold' : 'text-ink-secondary hover:text-green'}`}
            >
              {langName(l.code)}
              {langTab === l.code && <span className="absolute left-0 right-0 bottom-[-1px] h-[3px] bg-green rounded-t-full" />}
            </button>
          ))}
        </div>
        <div className="bg-paper-sunk border border-line-soft rounded-md p-3">
          <div className="text-2xs text-ink-secondary mb-1">标题 / 正文 / 摘要（当前语言：{langName(langTab)}）</div>
          <p className="text-base text-ink">{LANG_SAMPLES[langTab]}</p>
        </div>
        <div className="mt-3 flex items-center gap-2 text-2xs text-ink-secondary">
          <span>发布前校验：</span>
          <Badge tone="good-soft">五语言全填</Badge>
          <Badge tone="good-soft">链接合法</Badge>
          <Badge tone={kind === 'celebrity' ? 'good-soft' : 'neutral'}>{kind === 'celebrity' ? '四柱已实算' : '不要求'}</Badge>
        </div>
      </Card>

      {/* 下架二次确认弹窗（影响线上可见性，必填原因写入审计） */}
      <ConfirmModal
        open={takingDown !== null}
        title="下架确认"
        description={`确认下架「${takingDown?.displayName}」（${takingDown?.slug}）？下架后用户端立即不可见；操作与原因记入审计日志。`}
        confirmText="确认下架"
        requireReason
        danger
        onConfirm={(reason) => {
          toast.success(`「${takingDown?.displayName}」已下架，审计已记：${reason}`)
          setTakingDown(null)
        }}
        onCancel={() => setTakingDown(null)}
      />
    </div>
  )
}
