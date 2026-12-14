import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { Button } from '../Button/Button'
import { Icon } from '../Icon/Icon'
import {
  addDays,
  addMonths,
  endOfWeek,
  getMonthWeeks,
  isSameDay,
  isSameMonth,
  startOfDay,
  startOfMonth,
  startOfWeek,
  toISODate,
} from './dateUtils'
import './Calendar.css'

export type CalendarProps = Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> & {
  /** Selected day, or `null` for none. */
  value?: Date | null
  onChange?: (date: Date | null) => void
  /** Month shown first. Defaults to the selected day's month, then today's. */
  defaultMonth?: Date
  /** Earliest day that can be picked. */
  min?: Date
  /** Latest day that can be picked. */
  max?: Date
  /** Extra rule for days that cannot be picked. */
  isDateUnavailable?: (date: Date) => boolean
  /** "Today" for the dot and the Today button. Defaults to the current date. */
  today?: Date
  /** BCP 47 locale for month and weekday names. */
  locale?: string
  /** Short text above the actions, e.g. why some days are unavailable. */
  note?: ReactNode
  /** Shows the Clear and Today buttons. */
  showActions?: boolean
  clearLabel?: string
  todayLabel?: string
  previousMonthLabel?: string
  nextMonthLabel?: string
  /** Moves focus to the selected day (or today) when the calendar mounts. */
  autoFocus?: boolean
  /** Escape was pressed inside the calendar. */
  onEscape?: () => void
}

export function Calendar({
  value = null,
  onChange,
  defaultMonth,
  min,
  max,
  isDateUnavailable,
  today: todayProp,
  locale = 'en-GB',
  note,
  showActions = true,
  clearLabel = 'Clear',
  todayLabel = 'Today',
  previousMonthLabel = 'Previous month',
  nextMonthLabel = 'Next month',
  autoFocus = false,
  onEscape,
  className,
  onKeyDown,
  ...props
}: CalendarProps) {
  const today = startOfDay(todayProp ?? new Date())
  const [month, setMonth] = useState(() => startOfMonth(defaultMonth ?? value ?? today))
  const [focused, setFocused] = useState(() => startOfDay(value ?? today))
  const shouldFocus = useRef(autoFocus)
  const gridRef = useRef<HTMLTableElement>(null)

  const weeks = useMemo(() => getMonthWeeks(month), [month])

  const monthLabel = useMemo(
    () => new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(month),
    [locale, month],
  )
  const dayLabel = useMemo(
    () => new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    [locale],
  )
  const weekdays = useMemo(() => {
    const long = new Intl.DateTimeFormat(locale, { weekday: 'long' })
    const short = new Intl.DateTimeFormat(locale, { weekday: 'short' })
    return weeks[0].map((d) => ({ long: long.format(d), short: short.format(d).slice(0, 2) }))
  }, [locale, weeks])

  const isUnavailable = (date: Date) =>
    (min !== undefined && date < startOfDay(min)) ||
    (max !== undefined && date > startOfDay(max)) ||
    (isDateUnavailable?.(date) ?? false)

  // Keep the roving tab stop inside the visible month.
  const tabStop = isSameMonth(focused, month)
    ? focused
    : value && isSameMonth(value, month)
      ? startOfDay(value)
      : isSameMonth(today, month)
        ? today
        : month

  useEffect(() => {
    if (!shouldFocus.current) return
    shouldFocus.current = false
    gridRef.current
      ?.querySelector<HTMLButtonElement>(`[data-date="${toISODate(focused)}"]`)
      ?.focus()
  }, [focused, month])

  const moveFocus = (date: Date) => {
    setFocused(date)
    if (!isSameMonth(date, month)) setMonth(startOfMonth(date))
    shouldFocus.current = true
  }

  const select = (date: Date) => {
    if (isUnavailable(date)) return
    if (!isSameMonth(date, month)) setMonth(startOfMonth(date))
    setFocused(date)
    onChange?.(date)
  }

  const changeMonth = (delta: number) => {
    setMonth((m) => addMonths(m, delta))
    setFocused((f) => addMonths(f, delta))
  }

  const handleGridKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
    const keys: Record<string, () => Date> = {
      ArrowLeft: () => addDays(focused, -1),
      ArrowRight: () => addDays(focused, 1),
      ArrowUp: () => addDays(focused, -7),
      ArrowDown: () => addDays(focused, 7),
      Home: () => startOfWeek(focused),
      End: () => endOfWeek(focused),
      PageUp: () => addMonths(focused, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(focused, event.shiftKey ? 12 : 1),
    }
    const next = keys[event.key]
    if (!next) return
    event.preventDefault()
    moveFocus(next())
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    if (event.key === 'Escape' && onEscape) {
      event.preventDefault()
      onEscape()
    }
  }

  const todayUnavailable = isUnavailable(today)

  return (
    <div
      className={['calendar', className].filter(Boolean).join(' ')}
      onKeyDown={handleKeyDown}
      {...props}
    >
      <div className="calendar__header">
        <button
          type="button"
          className="calendar__nav"
          aria-label={previousMonthLabel}
          onClick={() => changeMonth(-1)}
        >
          <Icon name="chevron-left" size={16} />
        </button>
        <h2 className="calendar__title" aria-live="polite">
          {monthLabel}
        </h2>
        <button
          type="button"
          className="calendar__nav"
          aria-label={nextMonthLabel}
          onClick={() => changeMonth(1)}
        >
          <Icon name="chevron-right" size={16} />
        </button>
      </div>

      <table ref={gridRef} role="grid" aria-label={monthLabel} className="calendar__grid" onKeyDown={handleGridKeyDown}>
        <thead>
          <tr>
            {weekdays.map((w) => (
              <th key={w.long} scope="col" abbr={w.long} className="calendar__weekday">
                {w.short}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={toISODate(week[0])}>
              {week.map((date) => {
                const selected = isSameDay(date, value)
                const unavailable = isUnavailable(date)
                const outside = !isSameMonth(date, month)
                const isToday = isSameDay(date, today)
                const classes = [
                  'calendar__day',
                  selected && 'calendar__day--selected',
                  isToday && 'calendar__day--today',
                  unavailable && 'calendar__day--unavailable',
                  outside && 'calendar__day--outside',
                ]
                  .filter(Boolean)
                  .join(' ')

                return (
                  <td key={toISODate(date)} role="gridcell" aria-selected={selected}>
                    <button
                      type="button"
                      className={classes}
                      data-date={toISODate(date)}
                      tabIndex={isSameDay(date, tabStop) ? 0 : -1}
                      aria-label={dayLabel.format(date)}
                      aria-current={isToday ? 'date' : undefined}
                      aria-disabled={unavailable || undefined}
                      onClick={() => select(date)}
                      onFocus={() => setFocused(date)}
                    >
                      <span className="calendar__day-surface">{date.getDate()}</span>
                    </button>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {(note || showActions) && (
        <div className="calendar__footer">
          {note && <p className="calendar__note">{note}</p>}
          {showActions && (
            <div className="calendar__actions">
              <Button variant="ghost" size="large" onClick={() => onChange?.(null)}>
                {clearLabel}
              </Button>
              <Button
                variant="secondary"
                size="large"
                disabled={todayUnavailable}
                onClick={() => select(today)}
              >
                {todayLabel}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
