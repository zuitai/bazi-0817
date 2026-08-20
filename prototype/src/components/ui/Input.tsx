// ============================================================
// 文件作用：通用输入框（label + 输入 + 错误提示 + helperText）
// 使用方：  表单页（创建命盘、登录、配置等）
// 对外暴露：<Input> / <Select> / <Textarea>
// 纪律：    focus 边框改为绿色（金色 hover 已弃用，与旧项目一致）
// ============================================================

import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes, ReactNode } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  helperText?: string
  error?: string
  icon?: ReactNode
}

export function Input({ label, helperText, error, icon, className = '', ...rest }: InputProps) {
  return (
    <div className="w-full">
      {label && <label className="block mb-1 text-2xs text-ink-secondary">{label}</label>}
      <div className="relative">
        {icon && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted">{icon}</span>}
        <input
          className={`w-full bg-paper-soft border ${error ? 'border-red' : 'border-line-soft'} rounded-md px-3 ${icon ? 'pl-9' : ''} py-2 text-base text-ink placeholder:text-ink-muted focus:border-green focus:outline-none transition-colors ${className}`}
          {...rest}
        />
      </div>
      {error && <p className="mt-1 text-3xs text-red">{error}</p>}
      {helperText && !error && <p className="mt-1 text-3xs text-ink-muted">{helperText}</p>}
    </div>
  )
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  options: { value: string; label: string }[]
  helperText?: string
}

export function Select({ label, options, helperText, className = '', ...rest }: SelectProps) {
  return (
    <div className="w-full">
      {label && <label className="block mb-1 text-2xs text-ink-secondary">{label}</label>}
      <select
        className={`w-full bg-paper-soft border border-line-soft rounded-md px-3 py-2 text-base text-ink focus:border-green focus:outline-none transition-colors ${className}`}
        {...rest}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      {helperText && <p className="mt-1 text-3xs text-ink-muted">{helperText}</p>}
    </div>
  )
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  helperText?: string
}

export function Textarea({ label, helperText, className = '', ...rest }: TextareaProps) {
  return (
    <div className="w-full">
      {label && <label className="block mb-1 text-2xs text-ink-secondary">{label}</label>}
      <textarea
        className={`w-full bg-paper-soft border border-line-soft rounded-md px-3 py-2 text-base text-ink placeholder:text-ink-muted focus:border-green focus:outline-none resize-y transition-colors ${className}`}
        {...rest}
      />
      {helperText && <p className="mt-1 text-3xs text-ink-muted">{helperText}</p>}
    </div>
  )
}
