import { useId, type InputHTMLAttributes, type ReactNode } from 'react'
import './Switch.css'

export type SwitchColor =
  | 'sea'
  | 'eco'
  | 'neutral'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'disabled'

export type SwitchProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'color'> & {
  /** Setting label. The whole row (control and label) is the click target. */
  label: ReactNode
  /** Track color. Sea by default; use semantic colors only when they carry meaning. */
  color?: SwitchColor
  /** Text under the label. */
  helperText?: ReactNode
  /** Class name for the row element. */
  className?: string
}

/** A setting that takes effect immediately. */
export function Switch({
  label,
  color = 'sea',
  helperText,
  disabled,
  id,
  className,
  ...props
}: SwitchProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const helperId = helperText ? `${inputId}-helper` : undefined

  // Like Button: `color="disabled"` and `disabled` are the same thing.
  const isDisabled = disabled || color === 'disabled'
  const resolvedColor = isDisabled ? 'disabled' : color

  const classes = ['switch', `switch--${resolvedColor}`, className].filter(Boolean).join(' ')

  return (
    <label className={classes} htmlFor={inputId}>
      <input
        id={inputId}
        type="checkbox"
        // A native checkbox with role="switch" exposes its checked state as aria-checked.
        role="switch"
        className="switch__input"
        disabled={isDisabled}
        aria-describedby={helperId}
        {...props}
      />
      <span className="switch__track" aria-hidden="true">
        <span className="switch__thumb" />
      </span>
      <span className="switch__content">
        <span className="switch__label">{label}</span>
        {helperText && (
          <span id={helperId} className="switch__helper">
            {helperText}
          </span>
        )}
      </span>
    </label>
  )
}
