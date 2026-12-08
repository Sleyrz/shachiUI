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
  /** Option label. The whole row (control and label) is the click target. */
  label: ReactNode
  /** Validation status: colors the control and the helper text. */
  status?: RadioStatus
  /** Text under the label: description or validation message. */
  helperText?: ReactNode
  /** Shows the value but blocks changes (native radios have no read-only mode). */
  readOnly?: boolean
  /** Class name for the row element. */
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

  // Inside a RadioGroup the group owns name, selection and shared state.
  const group = useRadioGroup()
  const status = ownStatus ?? group?.status ?? 'default'
  const disabled = ownDisabled || group?.disabled
  const readOnly = ownReadOnly || group?.readOnly
  const required = ownRequired || group?.required
  const groupProps = group
    ? {
        name: group.name,
        checked: group.value !== undefined && group.value === String(value),
        onChange: (event: ChangeEvent<HTMLInputElement>) => {
          group.onChange(String(value), event)
          onChange?.(event)
        },
      }
    : { name, checked, onChange }

  const classes = [
    'radio',
    `radio--${status}`,
    // Group status colors the control; the group shows the message itself.
    group && ownStatus === undefined && 'radio--grouped',
    readOnly && 'radio--read-only',
    disabled && 'radio--disabled',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const handleClick = (event: MouseEvent<HTMLInputElement>) => {
    // Cancelling the click reverts the change, for mouse and arrow keys alike.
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
          {/* In a group the asterisk sits on the group label. */}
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
