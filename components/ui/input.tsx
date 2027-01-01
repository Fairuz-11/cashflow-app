import { InputHTMLAttributes, forwardRef, useId } from "react"

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

/**
 * Legacy Input — backward compat.
 * New code should use GlassInput from glass-input.tsx.
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = "", id, ...props }, ref) => {
    const generatedId = useId()
    const inputId = id ?? (label ? generatedId : undefined)

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wide"
          >
            {label}
            {props.required && <span className="text-[var(--negative)] ml-1">*</span>}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={`w-full px-4 py-2.5 rounded-[12px] border bg-[var(--glass-bg)]
            text-sm text-[var(--text-primary)] placeholder:text-[var(--text-disabled)]
            outline-none transition-all duration-150
            ${error
              ? "border-[var(--negative)] focus:ring-2 focus:ring-[var(--negative-subtle)]"
              : "border-[var(--border)] hover:border-[var(--border-strong)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-subtle)]"
            } ${className}`}
          {...props}
        />
        {error && (
          <p className="text-xs text-[var(--negative)]">{error}</p>
        )}
      </div>
    )
  }
)

Input.displayName = "Input"
