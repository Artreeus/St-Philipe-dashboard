import { cn } from "@/lib/utils"
import { forwardRef } from "react"

const labelCls = "block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5"
const requiredDot = <span className="text-[#C8922A] ml-0.5">*</span>

const baseInput = [
  "w-full px-3.5 py-2.5 text-sm rounded-lg border transition-all",
  "focus:outline-none focus:ring-2 focus:ring-[#C8922A]/20 focus:border-[#C8922A]",
  "placeholder:text-gray-300 text-gray-900",
].join(" ")

const normalBorder = "border-[#D1D9E6] bg-white hover:border-[#B8C4D8]"
const errorBorder  = "border-red-300 bg-red-50/40 focus:ring-red-100 focus:border-red-400"

/* ── Input ─────────────────────────────────────────────────────────── */

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  helpText?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helpText, className, ...props }, ref) => (
    <div className="space-y-1.5">
      {label && (
        <label className={labelCls}>
          {label}{props.required && requiredDot}
        </label>
      )}
      <input
        ref={ref}
        className={cn(baseInput, error ? errorBorder : normalBorder, className)}
        {...props}
      />
      {error    && <p className="text-xs text-red-500 flex items-center gap-1"><span>·</span>{error}</p>}
      {helpText && !error && <p className="text-xs text-gray-400">{helpText}</p>}
    </div>
  )
)
Input.displayName = "Input"

/* ── Select ─────────────────────────────────────────────────────────── */

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  options: { value: string | number; label: string }[]
  placeholder?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, options, placeholder, className, ...props }, ref) => (
    <div className="space-y-1.5">
      {label && (
        <label className={labelCls}>
          {label}{props.required && requiredDot}
        </label>
      )}
      <div className="relative">
        <select
          ref={ref}
          className={cn(
            "w-full pl-3.5 pr-9 py-2.5 text-sm rounded-lg border transition-all cursor-pointer appearance-none",
            "focus:outline-none focus:ring-2 focus:ring-[#C8922A]/20 focus:border-[#C8922A]",
            "text-gray-900 font-medium",
            error ? errorBorder : normalBorder,
            props.disabled && "opacity-50 cursor-not-allowed bg-gray-50",
            className
          )}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
          <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
      {error && <p className="text-xs text-red-500 flex items-center gap-1"><span>·</span>{error}</p>}
    </div>
  )
)
Select.displayName = "Select"

/* ── Textarea ───────────────────────────────────────────────────────── */

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  helpText?: string
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, helpText, className, ...props }, ref) => (
    <div className="space-y-1.5">
      {label && (
        <label className={labelCls}>
          {label}{props.required && requiredDot}
        </label>
      )}
      <textarea
        ref={ref}
        rows={3}
        className={cn(baseInput, "resize-none", error ? errorBorder : normalBorder, className)}
        {...props}
      />
      {error    && <p className="text-xs text-red-500 flex items-center gap-1"><span>·</span>{error}</p>}
      {helpText && !error && <p className="text-xs text-gray-400">{helpText}</p>}
    </div>
  )
)
Textarea.displayName = "Textarea"
