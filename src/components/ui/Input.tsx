import { cn } from '@/lib/utils'
import type { InputHTMLAttributes, TextareaHTMLAttributes, ReactNode } from 'react'

const labelCls = 'block text-xs font-semibold text-neutral-700 mb-1.5'
const inputBase =
  'w-full h-9 rounded-lg border border-neutral-300 bg-white px-3 text-sm text-neutral-900 placeholder:text-neutral-400 transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-400 hover:border-neutral-400 disabled:opacity-50 disabled:bg-neutral-50 disabled:cursor-not-allowed'
const errorCls = 'border-danger-400 focus:ring-danger-400 focus:border-danger-400'
const hintCls = 'mt-1 text-xs text-neutral-500'
const errorMsgCls = 'mt-1 text-xs text-danger-600 font-medium'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: string
  label?: string
  hint?: string
  leftIcon?: ReactNode
  rightIcon?: ReactNode
}

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string
  label?: string
  hint?: string
}

export function Input({ label, error, hint, className, id, leftIcon, rightIcon, ...props }: InputProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-')
  return (
    <div className="flex flex-col">
      {label && <label htmlFor={inputId} className={labelCls}>{label}</label>}
      <div className="relative">
        {leftIcon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none">
            {leftIcon}
          </span>
        )}
        <input
          id={inputId}
          className={cn(inputBase, error && errorCls, leftIcon && 'pl-9', rightIcon && 'pr-9', className)}
          {...props}
        />
        {rightIcon && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400">
            {rightIcon}
          </span>
        )}
      </div>
      {error && <p className={errorMsgCls}>{error}</p>}
      {hint && !error && <p className={hintCls}>{hint}</p>}
    </div>
  )
}

export function TextArea({ label, error, hint, className, id, ...props }: TextAreaProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-')
  return (
    <div className="flex flex-col">
      {label && <label htmlFor={inputId} className={labelCls}>{label}</label>}
      <textarea
        id={inputId}
        className={cn(
          'w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-400 hover:border-neutral-400 disabled:opacity-50 disabled:bg-neutral-50 resize-none',
          error && errorCls,
          className
        )}
        {...props}
      />
      {error && <p className={errorMsgCls}>{error}</p>}
      {hint && !error && <p className={hintCls}>{hint}</p>}
    </div>
  )
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  hint?: string
  options: { label: string; value: string }[]
  placeholder?: string
}

export function Select({ label, error, hint, options, placeholder, className, id, ...props }: SelectProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-')
  return (
    <div className="flex flex-col">
      {label && <label htmlFor={inputId} className={labelCls}>{label}</label>}
      <select
        id={inputId}
        className={cn(inputBase, 'cursor-pointer appearance-none bg-[url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'12\' height=\'12\' viewBox=\'0 0 12 12\'%3E%3Cpath fill=\'%2394a3b8\' d=\'M3 4.5L6 7.5L9 4.5\'/%3E%3C/svg%3E")] bg-no-repeat bg-[right_12px_center]', error && errorCls, className)}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {error && <p className={errorMsgCls}>{error}</p>}
      {hint && !error && <p className={hintCls}>{hint}</p>}
    </div>
  )
}
