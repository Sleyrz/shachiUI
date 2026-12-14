import { useId, type InputHTMLAttributes, type ReactNode } from 'react'
import './Input.css'

export type InputStatus = 'default' | 'error' | 'warning' | 'success'

export type InputType = 'email' | 'text' | 'tel' | 'url'

export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  label: ReactNode
  status?: InputStatus
  helperText?: ReactNode
  type?: InputType
  className?: string
}

export function Input({
  label,
  status = 'default',
  helperText,
  type = 'text',
  required,
  readOnly,
  disabled,
  id,
  className,
  ...props
}: InputProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const helperId = helperText ? `${inputId}-helper` : undefined

  const classes = [
    'input',
    `input--${status}`,
    readOnly && 'input--read-only',
    disabled && 'input--disabled',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classes}>
      <label className="input__label" htmlFor={inputId}>
        {label}
        {required && (
          <span className="input__required" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <input
        id={inputId}
        type={type}
        className="input__control"
        required={required}
        readOnly={readOnly}
        disabled={disabled}
        aria-invalid={status === 'error' || undefined}
        aria-describedby={helperId}
        {...props}
      />
      {helperText && (
        <p id={helperId} className="input__helper">
          {helperText}
        </p>
      )}
    </div>
  )
}
