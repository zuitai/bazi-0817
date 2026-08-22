// ============================================================
// 文件作用：语言切换器（5 语言：简/繁/英/日/韩 占位；任务书不要求真正 i18n）
// 使用方：  UserLayout 顶栏
// 对外暴露：<LanguageSwitcher>
// 纪律：    当前项 = 绿色高亮 + 字色变绿（与旧项目语言菜单一致）；
//           用 useOverlay 接管 Esc 关闭 + document 级外点关闭（§8）——
//           下拉没有遮罩层，必须走 closeOnOutsidePointer 才能外点关闭（遮罩方案对它无效）；
//           当前语言读/写 localStorage（key: lang），解析失败兜底 zh-Hans；
//           触发按钮 aria-haspopup="listbox"，下拉 ul[role=listbox] + 项 role=option
// ============================================================

import { useState } from 'react'
import { useOverlay } from './useOverlay'
import { Icon } from './Icon'

const LANGS = [
  { code: 'zh-Hans', label: '简体中文' },
  { code: 'zh-Hant', label: '繁體中文' },
  { code: 'en', label: 'English' },
  { code: 'ja', label: '日本語' },
  { code: 'ko', label: '한국어' },
]

const LANG_KEY = 'lang'

export function LanguageSwitcher() {
  const [current, setCurrent] = useState(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY)
      if (saved && LANGS.some((l) => l.code === saved)) return saved
    } catch {
      // localStorage 不可用时静默兜底
    }
    return 'zh-Hans'
  })
  const [open, setOpen] = useState(false)
  const label = LANGS.find((l) => l.code === current)?.label ?? '简体中文'
  const { containerRef } = useOverlay({
    open,
    onClose: () => setOpen(false),
    trapFocus: false, // 下拉框无需焦点陷阱
    closeOnOutsidePointer: true, // 无遮罩浮层：靠 document 级 pointerdown 实现外点关闭
  })

  return (
    <div className="relative" ref={containerRef}>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 px-3 py-1 text-2xs text-ink-secondary border border-line-soft rounded-full hover:border-green-line hover:text-green bg-transparent transition-colors"
      >
        <Icon name="globe" size={14} className="text-ink-secondary" />
        <span>{label}</span>
        {/* 下拉指示：原裸字符 ▾ 视觉约 8px 过小且违反 glyph 清零纪律，
            按质感五律律一换雪碧图 chevron ≥12px（间距 6px） */}
        <Icon name="chevron-down" size={12} className="text-ink-muted" />
      </button>
      {open && (
        <ul role="listbox" aria-label="选择语言" className="absolute right-0 top-full mt-1 bg-paper-soft border border-line-soft rounded-md shadow-overlay z-30 min-w-[160px] paper-card">
          {LANGS.map((l) => (
            <li key={l.code} role="none">
              <button
                role="option"
                aria-selected={current === l.code}
                onClick={() => {
                  setCurrent(l.code)
                  try {
                    localStorage.setItem(LANG_KEY, l.code)
                  } catch {
                    // 忽略写入失败
                  }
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
