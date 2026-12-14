import {
  useId,
  type ChangeEvent,
  type InputHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { useRadioGroup } from '../RadioGroup/RadioGroupContext'
import './Radio.css'

export type RadioStatus = 'default' | 'error' | 'warning' | 'success'

export type RadioProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  label: ReactNode
  status?: RadioStatus
  helperText?: ReactNode
  readOnly?: boolean
  className?: string
}

export function Radio({
  label,
  status: ownStatus,
  helperText,
  required: ownRequired,
  readOnly: ownReadOnly,
  disabled: ownDisabled,
  id,
  className,
  onClick,
  onChange,
  name,
  checked,
  value,
  ...props
}: RadioProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const helperId = helperText ? `${inputId}-helper` : undefined

  const group = useRadioGroup()
  const status = ownStatus ?? group?.status ?? 'default'
  const disabled = ownDisabled || group?.disabled
  const readOnly = ownReadOnly || group?.readOnly
  const required = ownRequired || group?.required
  // React derives a radio's onChange from the click event, so preventDefault in
  // handleClick does not stop it: a read-only radio ignores the change here.
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (readOnly) return
    group?.onChange(String(value), event)
    onChange?.(event)
  }
  const groupProps = group
    ? { name: group.name, checked: group.value !== undefined && group.value === String(value), onChange: handleChange }
    : { name, checked, onChange: handleChange }

  const classes = [
    'radio',
    `radio--${status}`,
    group && ownStatus === undefined && 'radio--grouped',
    readOnly && 'radio--read-only',
    disabled && 'radio--disabled',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const handleClick = (event: MouseEvent<HTMLInputElement>) => {
    if (readOnly) event.preventDefault()
    onClick?.(event)
  }

  return (
    <label className={classes} htmlFor={inputId}>
      <input
        id={inputId}
        type="radio"
        className="radio__input"
        required={required}
        disabled={disabled}
        aria-invalid={status === 'error' || undefined}
        aria-describedby={helperId}
        onClick={handleClick}
        value={value}
        {...groupProps}
        {...props}
      />
      <span className="radio__control" aria-hidden="true" />
      <span className="radio__content">
        <span className="radio__label">
          {label}
          {required && !group && (
            <span className="radio__required" aria-hidden="true">
              *
            </span>
          )}
        </span>
        {helperText && (
          <span id={helperId} className="radio__helper">
            {helperText}
          </span>
        )}
      </span>
    </label>
  )
}
