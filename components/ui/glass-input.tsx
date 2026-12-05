"use client"

import {
  InputHTMLAttributes,
  TextareaHTMLAttributes,
  ReactNode,
  forwardRef,
  useState,
} from "react"
import { cn } from "@/lib/cn"

/* ── Text Input ───────────────────────────────────────────────── */
interface GlassInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?:     string
  error?:     string
  hint?:      string
  leftIcon?:  ReactNode
  rightIcon?: ReactNode
  prefix?:    string   // e.g. "Rp"
}

export const GlassInput = forwardRef<HTMLInputElement, GlassInputProps>(
  (
    { label, error, hint, leftIcon, rightIcon, prefix, className = "", ...props },
    ref
  ) => {
    const [focused, setFocused] = useState(false)

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label className="block text-xs font-semibold text-[var(--text-secondary)] tracking-wide uppercase">
            {label}
            {props.required && (
              <span className="ml-1 text-[var(--negative)]">*</span>
            )}
          </label>
        )}

        <div
          className={cn(
            "relative flex items-center",
            "bg-[var(--glass-bg)] border rounded-[12px]",
            "transition-all duration-[150ms]",
            focused
              ? "border-[var(--accent)] shadow-[0_0_0_3px_var(--accent-subtle)]"
              : error
                ? "border-[var(--negative)] shadow-[0_0_0_3px_var(--negative-subtle)]"
                : "border-[var(--border)] hover:border-[var(--border-strong)]"
          )}
        >
          {/* Prefix label (e.g. "Rp") */}
          {prefix && (
            <span className="pl-4 pr-1 text-sm font-medium text-[var(--text-tertiary)] shrink-0 select-none">
              {prefix}
            </span>
          )}

          {/* Left icon */}
          {leftIcon && !prefix && (
            <span className="pl-3.5 text-[var(--text-tertiary)] shrink-0">
              {leftIcon}
            </span>
          )}

          <input
            ref={ref}
            onFocus={e => { setFocused(true); props.onFocus?.(e) }}
            onBlur={e => { setFocused(false); props.onBlur?.(e) }}
            className={cn(
              "flex-1 min-w-0 bg-transparent py-2.5 text-sm text-[var(--text-primary)]",
              "placeholder:text-[var(--text-disabled)]",
              "outline-none",
              leftIcon && !prefix ? "pl-2 pr-3.5" : "px-4",
              rightIcon ? "pr-2" : undefined,
              prefix ? "pl-1" : undefined,
              className
            )}
            {...props}
          />

          {/* Right icon */}
          {rightIcon && (
            <span className="pr-3.5 text-[var(--text-tertiary)] shrink-0">
              {rightIcon}
            </span>
          )}
        </div>

        {/* Error / hint */}
        {(error || hint) && (
          <p
            className={cn(
              "text-xs",
              error ? "text-[var(--negative)]" : "text-[var(--text-tertiary)]"
            )}
          >
            {error ?? hint}
          </p>
        )}
      </div>
    )
  }
)

GlassInput.displayName = "GlassInput"

/* ── Currency Input ───────────────────────────────────────────── */
interface CurrencyInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value"> {
  label?:    string
  error?:    string
  hint?:     string
  value:     string
  onChange:  (raw: string, display: string) => void
}

export function CurrencyInput({
  label,
  error,
  hint,
  value,
  onChange,
  ...props
}: CurrencyInputProps) {
  const [focused, setFocused] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw     = e.target.value.replace(/\D/g, "")
    const display = raw ? Number(raw).toLocaleString("id-ID") : ""
    onChange(raw, display)
  }

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label className="block text-xs font-semibold text-[var(--text-secondary)] tracking-wide uppercase">
          {label}
        </label>
      )}

      <div
        className={cn(
          "relative flex items-center",
          "bg-[var(--glass-bg)] border rounded-[12px]",
          "transition-all duration-[150ms]",
          focused
            ? "border-[var(--accent)] shadow-[0_0_0_3px_var(--accent-subtle)]"
            : error
              ? "border-[var(--negative)] shadow-[0_0_0_3px_var(--negative-subtle)]"
              : "border-[var(--border)] hover:border-[var(--border-strong)]"
        )}
      >
        <span className="pl-4 pr-1 text-sm font-semibold text-[var(--text-tertiary)] shrink-0 select-none">
          Rp
        </span>
        <input
          type="text"
          inputMode="numeric"
          value={value}
          onChange={handleChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="0"
          className="flex-1 min-w-0 bg-transparent pl-1 pr-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] placeholder:text-[var(--text-disabled)] outline-none font-balance"
          {...props}
        />
      </div>

      {error && (
        <p className="text-xs text-[var(--negative)]">{error}</p>
      )}
      {hint && !error && (
        <p className="text-xs text-[var(--text-tertiary)]">{hint}</p>
      )}
    </div>
  )
}

/* ── Textarea ─────────────────────────────────────────────────── */
interface GlassTextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  hint?:  string
}

export const GlassTextarea = forwardRef<HTMLTextAreaElement, GlassTextareaProps>(
  ({ label, error, hint, className = "", ...props }, ref) => {
    const [focused, setFocused] = useState(false)

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label className="block text-xs font-semibold text-[var(--text-secondary)] tracking-wide uppercase">
            {label}
          </label>
        )}

        <textarea
          ref={ref}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className={cn(
            "w-full bg-[var(--glass-bg)] border rounded-[12px]",
            "px-4 py-3 text-sm text-[var(--text-primary)]",
            "placeholder:text-[var(--text-disabled)]",
            "outline-none resize-none",
            "transition-all duration-[150ms]",
            focused
              ? "border-[var(--accent)] shadow-[0_0_0_3px_var(--accent-subtle)]"
              : error
                ? "border-[var(--negative)]"
                : "border-[var(--border)] hover:border-[var(--border-strong)]",
            className
          )}
          {...props}
        />

        {(error || hint) && (
          <p className={cn("text-xs", error ? "text-[var(--negative)]" : "text-[var(--text-tertiary)]")}>
            {error ?? hint}
          </p>
        )}
      </div>
    )
  }
)

GlassTextarea.displayName = "GlassTextarea"

/* ── Date Input ───────────────────────────────────────────────── */
export const DateInput = forwardRef<
  HTMLInputElement,
  Omit<GlassInputProps, "type">
>(({ label, error, ...props }, ref) => {
  return (
    <GlassInput
      ref={ref}
      type="date"
      label={label}
      error={error}
      {...props}
    />
  )
})

DateInput.displayName = "DateInput"
