// ============================================================
// 文件作用：通用输入框（label + 输入 + 错误提示 + helperText）
// 使用方：  表单页（创建命盘、登录、配置等）
// 对外暴露：<Input> / <Select> / <Textarea>
// 纪律：    focus 边框改为绿色（金色 hover 已弃用，与旧项目一致）；label 用 htmlFor 绑定 input 的 useId（无障碍 §8）；
//           错误/帮助文案用 text-2xs（13px，§1.1.3 中文正文不低于 13px）；
//           error 时输出 aria-invalid="true" 且 aria-describedby 指向错误文案 id（读屏可感知校验结果）；
//           调用方自带的 aria-describedby 会与内部 id 合并，不会被覆盖
// ============================================================

import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes, ReactNode } from 'react'
import { useId } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  helperText?: string
  error?: string
  icon?: ReactNode
}

export function Input({ label, helperText, error, icon, className = '', ...rest }: InputProps) {
  const inputId = useId()
  const errorId = `${inputId}-error`
  // 拆出调用方可能传入的 aria-describedby，与错误文案 id 合并（错误在前，优先播报）
  const { 'aria-describedby': externalDescribedby, ...inputRest } = rest
  const describedby =
    error || externalDescribedby
      ? [error ? errorId : null, externalDescribedby].filter(Boolean).join(' ')
      : undefined
  return (
    <div className="w-full">
      {label && (
        /* 用 flex 而非 block：legacy report.css 存在同名的 .block 类（带边框+24px 内边距），
           会把 label 污染成一个"框"；display:flex 同样让 mb-1 生效且不与 legacy 冲突 */
        <label htmlFor={inputId} className="mb-1 flex text-2xs text-ink-secondary">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted">{icon}</span>}
        <input
          id={inputId}
          className={`w-full bg-paper-soft border ${error ? 'border-red' : 'border-line-soft'} rounded-md px-3 ${icon ? 'pl-9' : ''} py-2 text-base text-ink placeholder:text-ink-muted focus:border-green focus:outline-none transition-colors ${className}`}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedby}
          {...inputRest}
        />
      </div>
      {error && <p id={errorId} className="mt-1 text-2xs text-red">{error}</p>}
      {helperText && !error && <p className="mt-1 text-2xs text-ink-muted">{helperText}</p>}
    </div>
  )
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  options: { value: string; label: string }[]
  helperText?: string
  error?: string
}

export function Select({ label, options, helperText, error, className = '', ...rest }: SelectProps) {
  const selectId = useId()
  const errorId = `${selectId}-error`
  const { 'aria-describedby': externalDescribedby, ...selectRest } = rest
  const describedby =
    error || externalDescribedby
      ? [error ? errorId : null, externalDescribedby].filter(Boolean).join(' ')
      : undefined
  return (
    <div className="w-full">
      {label && (
        /* 同 Input：避开 legacy .block 类名冲突（见上） */
        <label htmlFor={selectId} className="mb-1 flex text-2xs text-ink-secondary">
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={`w-full bg-paper-soft border ${error ? 'border-red' : 'border-line-soft'} rounded-md px-3 py-2 text-base text-ink focus:border-green focus:outline-none transition-colors ${className}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedby}
        {...selectRest}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      {error && <p id={errorId} className="mt-1 text-2xs text-red">{error}</p>}
      {helperText && !error && <p className="mt-1 text-2xs text-ink-muted">{helperText}</p>}
    </div>
  )
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  helperText?: string
}

export function Textarea({ label, helperText, className = '', ...rest }: TextareaProps) {
  const textareaId = useId()
  return (
    <div className="w-full">
      {label && (
        /* 同 Input：避开 legacy .block 类名冲突（见上） */
        <label htmlFor={textareaId} className="mb-1 flex text-2xs text-ink-secondary">
          {label}
        </label>
      )}
      <textarea
        id={textareaId}
        className={`w-full bg-paper-soft border border-line-soft rounded-md px-3 py-2 text-base text-ink placeholder:text-ink-muted focus:border-green focus:outline-none resize-y transition-colors ${className}`}
        {...rest}
      />
      {helperText && <p className="mt-1 text-2xs text-ink-muted">{helperText}</p>}
    </div>
  )
}
