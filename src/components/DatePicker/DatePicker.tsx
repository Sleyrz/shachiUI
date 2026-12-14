import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import { Icon } from '../Icon/Icon'
import type { FormFieldStatus } from '../FormField/FormField'
import { Calendar, type CalendarProps } from './Calendar'
import { startOfDay, toISODate } from './dateUtils'
import '../FormField/FormField.css'
import './DatePicker.css'

export type DatePickerProps = Pick<
  CalendarProps,
  | 'min'
  | 'max'
  | 'isDateUnavailable'
  | 'today'
  | 'locale'
  | 'showActions'
  | 'clearLabel'
  | 'todayLabel'
  | 'previousMonthLabel'
  | 'nextMonthLabel'
> & {
  label: ReactNode
  description?: ReactNode
  /** Message under the field. Its colour and icon follow `status`. */
  message?: ReactNode
  status?: FormFieldStatus
  placeholder?: string
  /** Selected day (controlled). */
  value?: Date | null
  /** Selected day on first render (uncontrolled). */
  defaultValue?: Date | null
  onChange?: (date: Date | null) => void
  /** Text above the calendar actions, e.g. why some days are unavailable. */
  calendarNote?: ReactNode
  /** Formats the chosen day in the field. Defaults to e.g. "11 December 2026". */
  formatDate?: (date: Date) => string
  /** Submits the day as yyyy-mm-dd under this name. */
  name?: string
  id?: string
  required?: boolean
  optional?: boolean
  optionalLabel?: string
  /** Read by screen readers after the label when `required` is set. */
  requiredLabel?: string
  disabled?: boolean
  readOnly?: boolean
  /** Read by screen readers after the label when `readOnly` is set. */
  readOnlyLabel?: string
  /** Opens the calendar on first render. */
  defaultOpen?: boolean
  className?: string
}

const statusIcons = {
  default: undefined,
  error: 'alert-circle',
  warning: 'alert-triangle',
  success: 'circle-check',
} as const

export function DatePicker({
  label,
  description,
  message,
  status = 'default',
  placeholder = 'Select a date',
  value,
  defaultValue = null,
  onChange,
  calendarNote,
  formatDate,
  name,
  id,
  required,
  optional = false,
  optionalLabel = 'Optional',
  requiredLabel = 'Required',
  disabled = false,
  readOnly = false,
  readOnlyLabel = 'Read only',
  defaultOpen = false,
  locale = 'en-GB',
  className,
  ...calendarProps
}: DatePickerProps) {
  const generatedId = useId()
  const triggerId = id ?? generatedId
  const labelId = `${triggerId}-label`
  const valueId = `${triggerId}-value`
  const descriptionId = description ? `${triggerId}-description` : undefined
  const messageId = message ? `${triggerId}-message` : undefined
  const dialogId = `${triggerId}-calendar`

  const [innerValue, setInnerValue] = useState<Date | null>(defaultValue)
  const selected = value !== undefined ? value : innerValue
  const [open, setOpen] = useState(defaultOpen && !disabled && !readOnly)

  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  const formatter = useMemo(
    () => new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' }),
    [locale],
  )
  const display = selected ? (formatDate ? formatDate(selected) : formatter.format(selected)) : null

  const close = (returnFocus: boolean) => {
    setOpen(false)
    if (returnFocus) triggerRef.current?.focus()
  }

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  const handleChange = (date: Date | null) => {
    const next = date ? startOfDay(date) : null
    if (value === undefined) setInnerValue(next)
    onChange?.(next)
    close(true)
  }

  const effectiveStatus = disabled || readOnly ? 'default' : status
  const messageIcon = disabled ? undefined : readOnly ? 'lock' : statusIcons[status]

  const classes = [
    'form-field',
    'date-picker',
    `form-field--${effectiveStatus}`,
    readOnly && 'form-field--read-only',
    disabled && 'form-field--disabled',
    open && 'date-picker--open',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div ref={rootRef} className={classes}>
      <div className="form-field__header">
        <div className="form-field__label-row">
          <label id={labelId} className="form-field__label" htmlFor={triggerId}>
            {label}
            {required && (
              <span className="form-field__required" aria-hidden="true">
                *
              </span>
            )}
            {required && <span className="form-field__sr-only">, {requiredLabel}</span>}
            {readOnly && <span className="form-field__sr-only">, {readOnlyLabel}</span>}
          </label>
          {optional && !required && <span className="form-field__optional">{optionalLabel}</span>}
        </div>
        {description && (
          <p id={descriptionId} className="form-field__description">
            {description}
          </p>
        )}
      </div>

      <div className="date-picker__anchor">
        <div className="form-field__field">
          <button
            ref={triggerRef}
            id={triggerId}
            type="button"
            className="form-field__control date-picker__trigger"
            disabled={disabled}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={open ? dialogId : undefined}
            aria-labelledby={`${labelId} ${valueId}`}
            aria-describedby={[descriptionId, messageId].filter(Boolean).join(' ') || undefined}
            aria-invalid={effectiveStatus === 'error' || undefined}
            onClick={() => !readOnly && setOpen((o) => !o)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown' && !readOnly) {
                e.preventDefault()
                setOpen(true)
              }
            }}
          >
            <span
              id={valueId}
              className={display ? 'date-picker__value' : 'date-picker__value date-picker__value--placeholder'}
            >
              {display ?? placeholder}
            </span>
          </button>
          <span className="form-field__chevron" aria-hidden="true">
            <Icon name="calendar" size={16} />
          </span>
        </div>

        {open && (
          <div
            id={dialogId}
            role="dialog"
            aria-modal="false"
            aria-labelledby={labelId}
            className="date-picker__popover"
          >
            <Calendar
              {...calendarProps}
              locale={locale}
              value={selected}
              onChange={handleChange}
              note={calendarNote}
              autoFocus
              onEscape={() => close(true)}
            />
          </div>
        )}
      </div>

      {message && (
        <div className="form-field__message-row">
          {messageIcon && (
            <span className="form-field__status-icon" aria-hidden="true">
              <Icon name={messageIcon} size={16} />
            </span>
          )}
          <p id={messageId} className="form-field__message">
            {message}
          </p>
        </div>
      )}

      {name && <input type="hidden" name={name} value={selected ? toISODate(selected) : ''} />}
    </div>
  )
}
