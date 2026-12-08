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
  /** Option label. The whole row (control and label) is the click target. */
  label: ReactNode
  /** Validation status: colors the control and the helper text. */
  status?: CheckboxStatus
  /** Text under the label: description or validation message. */
  helperText?: ReactNode
  /** Partly selected parent (e.g. "Select all" when only some children are on). */
  indeterminate?: boolean
  /** Shows the value but blocks changes (native checkboxes have no read-only mode). */
  readOnly?: boolean
  /** Class name for the row element. */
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

  // Inside a CheckboxGroup the group owns name, selection and shared state.
  const group = useCheckboxGroup()
  const status = ownStatus ?? group?.status ?? 'default'
  const disabled = ownDisabled || group?.disabled
  const readOnly = ownReadOnly || group?.readOnly
  const groupProps = group
    ? {
        name: group.name,
        checked: group.value.includes(String(value)),
        onChange: (event: ChangeEvent<HTMLInputElement>) => {
          group.onToggle(String(value), event.target.checked, event)
          onChange?.(event)
        },
      }
    : { name, checked, onChange }

  const classes = [
    'checkbox',
    `checkbox--${status}`,
    // Group status colors the control; the group shows the message itself.
    group && ownStatus === undefined && 'checkbox--grouped',
    readOnly && 'checkbox--read-only',
    disabled && 'checkbox--disabled',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const handleClick = (event: MouseEvent<HTMLInputElement>) => {
    // Cancelling the click reverts the toggle, for mouse and the space key alike.
    if (readOnly) event.preventDefault()
    onClick?.(event)
  }

  return (
    <label className={classes} htmlFor={inputId}>
      <input
        // `indeterminate` exists only as a DOM property, not as an attribute.
        ref={(el) => {
          if (el) el.indeterminate = indeterminate
        }}
        id={inputId}
        type="checkbox"
        className="checkbox__input"
        // In a group "required" means "pick at least one", which native validation can't express.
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
