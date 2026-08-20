// ============================================================
// 文件作用：语言切换器（5 语言：简/繁/英/日/韩 占位；任务书不要求真正 i18n）
// 使用方：  UserLayout 顶栏
// 对外暴露：<LanguageSwitcher>
// 纪律：    当前项 = 绿色高亮 + 字色变绿（与旧项目语言菜单一致）
// ============================================================

import { useState } from 'react'

const LANGS = [
  { code: 'zh-Hans', label: '简体中文' },
  { code: 'zh-Hant', label: '繁體中文' },
  { code: 'en', label: 'English' },
  { code: 'ja', label: '日本語' },
  { code: 'ko', label: '한국어' },
]

export function LanguageSwitcher() {
  const [current, setCurrent] = useState('zh-Hans')
  const [open, setOpen] = useState(false)
  const label = LANGS.find((l) => l.code === current)?.label ?? '简体中文'

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1 px-3 py-1 text-2xs text-ink-secondary border border-line-soft rounded-full hover:border-green-line hover:text-green bg-transparent transition-colors"
      >
        <span>🌐</span>
        <span>{label}</span>
        <span className="text-ink-muted">�</span>
      </button>
      {open && (
        <ul className="absolute right-0 top-full mt-1 bg-paper-soft border border-line-soft rounded-md shadow-overlay z-30 min-w-[160px] paper-card">
          {LANGS.map((l) => (
            <li key={l.code}>
              <button
                onClick={() => {
                  setCurrent(l.code)
                  setOpen(false)
                }}
                className={`w-full text-left px-3 py-2 text-2xs transition-colors ${current === l.code ? 'text-green font-bold bg-green-soft' : 'text-ink hover:bg-paper-sunk'}`}
              >
                {l.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
