import { clsx } from 'clsx'
import { InputHTMLAttributes, TextareaHTMLAttributes, forwardRef, useId } from 'react'

/**
 * Text fields in the house style: white on a warm hairline, 44px tall, a soft
 * teal ring on focus and a red one when the field has an error. The label is
 * tied to the field and the error message is read out with it.
 */
export function fieldClass(error?: boolean, className?: string) {
  return clsx(
    'w-full bg-white border rounded-xl px-3.5 text-[15px] text-[#0E1E2B] placeholder:text-[#9AA5AD] outline-none',
    'transition-[border-color,box-shadow] duration-150',
    error
      ? 'border-[#D14343] focus:ring-[3px] focus:ring-[#D14343]/15'
      : 'border-[#D8D3C7] hover:border-[#0E1E2B]/35 focus:border-[#0F6E56] focus:ring-[3px] focus:ring-[#0F6E56]/15',
    className,
  )
}

export const labelClass = 'text-sm font-semibold text-[#0E1E2B]'
export const errorClass = 'text-[13px] text-[#B42318]'

function RequiredMark() {
  return <span className="text-[#B42318]" aria-hidden="true"> *</span>
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  required?: boolean
  error?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, required, error, className, id, ...props }, ref) => {
    const autoId = useId()
    const fieldId = id ?? autoId
    const errorId = `${fieldId}-error`
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={fieldId} className={labelClass}>
            {label}{required && <RequiredMark />}
          </label>
        )}
        <input
          ref={ref}
          id={fieldId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          aria-required={required || undefined}
          className={fieldClass(!!error, clsx('h-11', className))}
          {...props}
        />
        {error && <p id={errorId} className={errorClass}>{error}</p>}
      </div>
    )
  }
)
Input.displayName = 'Input'

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, className, id, ...props }, ref) => {
    const autoId = useId()
    const fieldId = id ?? autoId
    const errorId = `${fieldId}-error`
    return (
      <div className="flex flex-col gap-1.5">
        {label && <label htmlFor={fieldId} className={labelClass}>{label}</label>}
        <textarea
          ref={ref}
          id={fieldId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={fieldClass(!!error, clsx('py-2.5 leading-relaxed resize-y min-h-[88px]', className))}
          {...props}
        />
        {error && <p id={errorId} className={errorClass}>{error}</p>}
      </div>
    )
  }
)
Textarea.displayName = 'Textarea'
