import { useId, useState, type ChangeEvent, type HTMLAttributes, type ReactNode } from 'react'
import type { CheckboxStatus } from '../Checkbox/Checkbox'
import { CheckboxGroupContext } from './CheckboxGroupContext'
import './CheckboxGroup.css'

export type CheckboxGroupOrientation = 'vertical' | 'horizontal'

export type CheckboxGroupProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  'onChange' | 'defaultValue'
> & {
  /** Group label (the question the options answer). */
  label: ReactNode
  /** Shared `name` for the checkboxes; generated when omitted. */
  name?: string
  /** Selected values (controlled). */
  value?: string[]
  /** Initially selected values (uncontrolled). */
  defaultValue?: string[]
  onChange?: (value: string[], event: ChangeEvent<HTMLInputElement>) => void
  /** Validation status for the whole group: colors every control and the message. */
  status?: CheckboxStatus
  /** Text under the group: hint or validation message. */
  helperText?: ReactNode
  /** Shows the asterisk. "Pick at least one" is up to your validation. */
  required?: boolean
  disabled?: boolean
  readOnly?: boolean
  orientation?: CheckboxGroupOrientation
  /** `Checkbox` components. */
  children: ReactNode
}

export function CheckboxGroup({
  label,
  name,
  value,
  defaultValue = [],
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
}: CheckboxGroupProps) {
  const id = useId()
  const labelId = `${id}-label`
  const helperId = helperText ? `${id}-helper` : undefined

  const [innerValue, setInnerValue] = useState(defaultValue)
  const isControlled = value !== undefined
  const selected = isControlled ? value : innerValue

  const handleToggle = (item: string, checked: boolean, event: ChangeEvent<HTMLInputElement>) => {
    const next = checked ? [...selected, item] : selected.filter((v) => v !== item)
    if (!isControlled) setInnerValue(next)
    onChange?.(next, event)
  }

  const classes = [
    'checkbox-group',
    `checkbox-group--${status}`,
    `checkbox-group--${orientation}`,
    disabled && 'checkbox-group--disabled',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div
      role="group"
      className={classes}
      aria-labelledby={labelId}
      aria-describedby={helperId}
      aria-disabled={disabled || undefined}
      {...props}
    >
      <span id={labelId} className="checkbox-group__label">
        {label}
        {required && (
          <span className="checkbox-group__required" aria-hidden="true">
            *
          </span>
        )}
      </span>
      <div className="checkbox-group__options">
        <CheckboxGroupContext.Provider
          value={{
            name: name ?? id,
            value: selected,
            onToggle: handleToggle,
            status,
            disabled,
            readOnly,
          }}
        >
          {children}
        </CheckboxGroupContext.Provider>
      </div>
      {helperText && (
        <p id={helperId} className="checkbox-group__helper">
          {helperText}
        </p>
      )}
    </div>
  )
}
