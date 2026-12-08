import { useId, type ReactNode, type TextareaHTMLAttributes } from 'react'
import './Textarea.css'

export type TextareaStatus = 'default' | 'error' | 'warning' | 'success'

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: ReactNode
  status?: TextareaStatus
  helperText?: ReactNode
  className?: string
}

export function Textarea({
  label,
  status = 'default',
  helperText,
  required,
  readOnly,
  disabled,
  id,
  className,
  ...props
}: TextareaProps) {
  const generatedId = useId()
  const textareaId = id ?? generatedId
  const helperId = helperText ? `${textareaId}-helper` : undefined

  const classes = [
    'textarea',
    `textarea--${status}`,
    readOnly && 'textarea--read-only',
    disabled && 'textarea--disabled',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classes}>
      <label className="textarea__label" htmlFor={textareaId}>
        {label}
        {required && (
          <span className="textarea__required" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <textarea
        id={textareaId}
        className="textarea__control"
        required={required}
        readOnly={readOnly}
        disabled={disabled}
        aria-invalid={status === 'error' || undefined}
        aria-describedby={helperId}
        {...props}
      />
      {helperText && (
        <p id={helperId} className="textarea__helper">
          {helperText}
        </p>
      )}
    </div>
  )
}
