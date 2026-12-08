import { useId, useState, type ChangeEvent, type HTMLAttributes, type ReactNode } from 'react'
import type { RadioStatus } from '../Radio/Radio'
import { RadioGroupContext } from './RadioGroupContext'
import './RadioGroup.css'

export type RadioGroupOrientation = 'vertical' | 'horizontal'

export type RadioGroupProps = Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> & {
  /** Group label (the question the options answer). */
  label: ReactNode
  /** Shared `name` for the radios; generated when omitted. */
  name?: string
  /** Selected value (controlled). */
  value?: string
  /** Initially selected value (uncontrolled). */
  defaultValue?: string
  onChange?: (value: string, event: ChangeEvent<HTMLInputElement>) => void
  /** Validation status for the whole group: colors every control and the message. */
  status?: RadioStatus
  /** Text under the group: hint or validation message. */
  helperText?: ReactNode
  required?: boolean
  disabled?: boolean
  readOnly?: boolean
  orientation?: RadioGroupOrientation
  /** `Radio` components. */
  children: ReactNode
}

export function RadioGroup({
  label,
  name,
  value,
  defaultValue,
  onChange,
  status = 'default',
  helperText,
  required,
  disabled,
  readOnly,
  orientation = 'vertical',
  className,
  children,
  ...props
}: RadioGroupProps) {
  const id = useId()
  const labelId = `${id}-label`
  const helperId = helperText ? `${id}-helper` : undefined

  const [innerValue, setInnerValue] = useState(defaultValue)
  const isControlled = value !== undefined
  const selected = isControlled ? value : innerValue

  const handleChange = (next: string, event: ChangeEvent<HTMLInputElement>) => {
    if (!isControlled) setInnerValue(next)
    onChange?.(next, event)
  }

  const classes = [
    'radio-group',
    `radio-group--${status}`,
    `radio-group--${orientation}`,
    disabled && 'radio-group--disabled',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div
      role="radiogroup"
      className={classes}
      aria-labelledby={labelId}
      aria-describedby={helperId}
      aria-required={required || undefined}
      aria-invalid={status === 'error' || undefined}
      aria-readonly={readOnly || undefined}
      aria-disabled={disabled || undefined}
      {...props}
    >
      <span id={labelId} className="radio-group__label">
        {label}
        {required && (
          <span className="radio-group__required" aria-hidden="true">
            *
          </span>
        )}
      </span>
      <div className="radio-group__options">
        <RadioGroupContext.Provider
          value={{
            name: name ?? id,
            value: selected,
            onChange: handleChange,
            status,
            required,
            disabled,
            readOnly,
          }}
        >
          {children}
        </RadioGroupContext.Provider>
      </div>
      {helperText && (
        <p id={helperId} className="radio-group__helper">
          {helperText}
        </p>
      )}
    </div>
  )
}
