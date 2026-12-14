import {
  useId,
  useState,
  type ChangeEvent,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/icons'
import './FormField.css'

export type FormFieldControl = 'text' | 'select' | 'multiline'

export type FormFieldStatus = 'default' | 'error' | 'warning' | 'success'

type FormFieldBaseProps = {
  label: ReactNode
  /** Secondary text under the label. */
  description?: ReactNode
  /** Message under the control. Its colour and icon follow `status`. */
  message?: ReactNode
  status?: FormFieldStatus
  /** Shows "Optional" next to the label. Ignored when `required` is set. */
  optional?: boolean
  optionalLabel?: string
  /** Short hint shown as a tooltip on the info icon next to the label. */
  info?: string
  leadingIcon?: IconName | ReactNode
  /** Shows a `current/maxLength` counter in the message row. Needs `maxLength`. */
  showCounter?: boolean
  className?: string
}

type TextFieldProps = FormFieldBaseProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, 'className' | 'children'> & {
    control?: 'text'
  }

type SelectFieldProps = FormFieldBaseProps &
  Omit<SelectHTMLAttributes<HTMLSelectElement>, 'className'> & {
    control: 'select'
    placeholder?: string
    children: ReactNode
  }

type MultilineFieldProps = FormFieldBaseProps &
  Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'className' | 'children'> & {
    control: 'multiline'
  }

export type FormFieldProps = TextFieldProps | SelectFieldProps | MultilineFieldProps

const statusIcons: Record<FormFieldStatus, IconName | undefined> = {
  default: undefined,
  error: 'alert-circle',
  warning: 'alert-triangle',
  success: 'circle-check',
}

const toText = (v: unknown) => (v == null ? '' : Array.isArray(v) ? v.join(',') : String(v))

export function FormField(props: FormFieldProps) {
  const {
    label,
    description,
    message,
    status = 'default',
    optional = false,
    optionalLabel = 'Optional',
    info,
    leadingIcon,
    showCounter = false,
    className,
    control = 'text',
    id,
    required,
    disabled,
    readOnly = false,
    maxLength,
    onChange,
    ...rest
  } = props as FormFieldBaseProps & {
    control?: FormFieldControl
    id?: string
    required?: boolean
    disabled?: boolean
    readOnly?: boolean
    maxLength?: number
    value?: unknown
    defaultValue?: unknown
    placeholder?: string
    children?: ReactNode
    onChange?: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void
  }

  const generatedId = useId()
  const controlId = id ?? generatedId
  const descriptionId = description ? `${controlId}-description` : undefined
  const messageId = message ? `${controlId}-message` : undefined

  const controlled = 'value' in props && props.value !== undefined
  const [innerValue, setInnerValue] = useState(() => toText(props.defaultValue))
  const currentValue = controlled ? toText(props.value) : innerValue

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    if (!controlled) setInnerValue(event.target.value)
    onChange?.(event)
  }

  const counterVisible = showCounter && typeof maxLength === 'number'
  const messageIcon: IconName | undefined = disabled
    ? undefined
    : readOnly
      ? 'lock'
      : statusIcons[status]
  const effectiveStatus = disabled || readOnly ? 'default' : status

  const classes = [
    'form-field',
    `form-field--${control}`,
    `form-field--${effectiveStatus}`,
    readOnly && 'form-field--read-only',
    disabled && 'form-field--disabled',
    control === 'select' && currentValue === '' && 'form-field--empty',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const shared = {
    id: controlId,
    className: 'form-field__control',
    required,
    disabled,
    onChange: handleChange,
    'aria-invalid': effectiveStatus === 'error' || undefined,
    'aria-describedby': [descriptionId, messageId].filter(Boolean).join(' ') || undefined,
  }

  const leading =
    typeof leadingIcon === 'string' ? (
      <Icon name={leadingIcon as IconName} size={16} />
    ) : (
      leadingIcon
    )

  let field: ReactNode
  if (control === 'select') {
    const { placeholder, children, ...selectRest } = rest as Omit<
      SelectFieldProps,
      keyof FormFieldBaseProps | 'control'
    >
    // A read-only <select> does not exist natively: block changes and keep it focusable.
    field = (
      <select
        {...selectRest}
        {...shared}
        aria-readonly={readOnly || undefined}
        onChange={readOnly ? undefined : handleChange}
        onMouseDown={readOnly ? (e) => e.preventDefault() : selectRest.onMouseDown}
        onKeyDown={
          readOnly
            ? (e) => {
                if (e.key !== 'Tab') e.preventDefault()
              }
            : selectRest.onKeyDown
        }
      >
        {placeholder !== undefined && (
          <option value="" disabled hidden>
            {placeholder}
          </option>
        )}
        {children}
      </select>
    )
  } else if (control === 'multiline') {
    field = (
      <textarea
        {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)}
        {...shared}
        readOnly={readOnly}
        maxLength={maxLength}
      />
    )
  } else {
    field = (
      <input
        type="text"
        {...(rest as InputHTMLAttributes<HTMLInputElement>)}
        {...shared}
        readOnly={readOnly}
        maxLength={maxLength}
      />
    )
  }

  return (
    <div className={classes}>
      <div className="form-field__header">
        <div className="form-field__label-row">
          <label className="form-field__label" htmlFor={controlId}>
            {label}
            {required && (
              <span className="form-field__required" aria-hidden="true">
                *
              </span>
            )}
          </label>
          {optional && !required && <span className="form-field__optional">{optionalLabel}</span>}
          {info && (
            <span className="form-field__info" title={info} role="img" aria-label={info}>
              <Icon name="info-circle" size={16} />
            </span>
          )}
        </div>
        {description && (
          <p id={descriptionId} className="form-field__description">
            {description}
          </p>
        )}
      </div>

      <div className="form-field__field">
        {leading && control !== 'multiline' && (
          <span className="form-field__leading" aria-hidden="true">
            {leading}
          </span>
        )}
        {field}
        {control === 'select' && (
          <span className="form-field__chevron" aria-hidden="true">
            <Icon name="chevron-down" size={16} />
          </span>
        )}
      </div>

      {(message || counterVisible) && (
        <div className="form-field__message-row">
          {message && messageIcon && (
            <span className="form-field__status-icon" aria-hidden="true">
              <Icon name={messageIcon} size={16} />
            </span>
          )}
          <p id={messageId} className="form-field__message">
            {message}
          </p>
          {counterVisible && (
            <span className="form-field__counter" aria-live="polite">
              {currentValue.length}/{maxLength}
            </span>
          )}
        </div>
      )}
    </div>
  )
}
