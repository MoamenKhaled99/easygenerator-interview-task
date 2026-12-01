import { forwardRef, useId } from 'react'
import type { InputHTMLAttributes } from 'react'

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  /** Field-level error message, if any. */
  error?: string
  /** Optional hint shown under the field when there is no error. */
  hint?: string
}

/**
 * Labelled text input wired for accessibility (label association,
 * `aria-invalid`, `aria-describedby`) and for react-hook-form via ref
 * forwarding.
 */
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  function TextField({ label, error, hint, id, className = '', ...rest }, ref) {
    const generatedId = useId()
    const fieldId = id ?? generatedId
    const errorId = `${fieldId}-error`
    const hintId = `${fieldId}-hint`
    const describedBy = error ? errorId : hint ? hintId : undefined

    return (
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={fieldId}
          className="text-sm font-medium text-slate-700 dark:text-slate-200"
        >
          {label}
        </label>
        <input
          ref={ref}
          id={fieldId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={[
            'rounded-lg border bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm transition',
            'placeholder:text-slate-400',
            'focus:outline-2 focus:outline-offset-2',
            'dark:bg-slate-900 dark:text-slate-100',
            error
              ? 'border-red-400 focus:outline-red-500 dark:border-red-500'
              : 'border-slate-300 focus:outline-indigo-500 dark:border-slate-700',
            className,
          ].join(' ')}
          {...rest}
        />
        {error ? (
          <p id={errorId} role="alert" className="text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        ) : hint ? (
          <p id={hintId} className="text-xs text-slate-500 dark:text-slate-400">
            {hint}
          </p>
        ) : null}
      </div>
    )
  },
)
