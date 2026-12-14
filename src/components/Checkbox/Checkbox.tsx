import {
  useId,
  type ChangeEvent,
  type InputHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { Icon } from '../Icon/Icon'
import { useCheckboxGroup } from '../CheckboxGroup/CheckboxGroupContext'
import './Checkbox.css'

export type CheckboxStatus = 'default' | 'error' | 'warning' | 'success'

export type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  label: ReactNode
  status?: CheckboxStatus
  helperText?: ReactNode
  indeterminate?: boolean
  readOnly?: boolean
  className?: string
}

export function Checkbox({
  label,
  status: ownStatus,
  helperText,
  indeterminate = false,
  required,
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
}: CheckboxProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const helperId = helperText ? `${inputId}-helper` : undefined

  const group = useCheckboxGroup()
  const status = ownStatus ?? group?.status ?? 'default'
  const disabled = ownDisabled || group?.disabled
  const readOnly = ownReadOnly || group?.readOnly
  // React derives a checkbox's onChange from the click event, so preventDefault in
  // handleClick does not stop it: a read-only box ignores the change here.
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (readOnly) return
    group?.onToggle(String(value), event.target.checked, event)
    onChange?.(event)
  }
  const groupProps = group
    ? { name: group.name, checked: group.value.includes(String(value)), onChange: handleChange }
    : { name, checked, onChange: handleChange }

  const classes = [
    'checkbox',
    `checkbox--${status}`,
    group && ownStatus === undefined && 'checkbox--grouped',
    readOnly && 'checkbox--read-only',
    disabled && 'checkbox--disabled',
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
        ref={(el) => {
          if (el) el.indeterminate = indeterminate
        }}
        id={inputId}
        type="checkbox"
        className="checkbox__input"
        required={group ? undefined : required}
        disabled={disabled}
        aria-invalid={status === 'error' || undefined}
        aria-readonly={readOnly || undefined}
        aria-describedby={helperId}
        onClick={handleClick}
        value={value}
        {...groupProps}
        {...props}
      />
      <span className="checkbox__control" aria-hidden="true">
        <Icon name="check" size="medium" strokeWidth={3} className="checkbox__check" />
        <Icon name="minus" size="medium" strokeWidth={3} className="checkbox__minus" />
      </span>
      <span className="checkbox__content">
        <span className="checkbox__label">
          {label}
          {required && !group && (
            <span className="checkbox__required" aria-hidden="true">
              *
            </span>
          )}
        </span>
        {helperText && (
          <span id={helperId} className="checkbox__helper">
            {helperText}
          </span>
        )}
      </span>
    </label>
  )
}
