import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/icons'
import type { FormFieldStatus } from '../FormField/FormField'
import { MenuItem } from './MenuItem'
import '../FormField/FormField.css'
import './Select.css'

export type SelectOption = {
  value: string
  label: string
  /** Second line in small type, e.g. "SKM · 17 min". */
  meta?: ReactNode
  icon?: IconName | ReactNode
  disabled?: boolean
}

export type SelectProps = {
  label: ReactNode
  options: SelectOption[]
  /** Selected value (controlled). `null` for none. */
  value?: string | null
  /** Selected value on first render (uncontrolled). */
  defaultValue?: string | null
  onChange?: (value: string, option: SelectOption) => void
  placeholder?: string
  description?: ReactNode
  /** Message under the field. Its colour follows `status`. */
  message?: ReactNode
  status?: FormFieldStatus
  required?: boolean
  optional?: boolean
  optionalLabel?: string
  disabled?: boolean
  readOnly?: boolean
  /** Submits the value under this name. */
  name?: string
  id?: string
  /** Opens the list on first render. */
  defaultOpen?: boolean
  className?: string
}

const PAGE = 10
const TYPEAHEAD_MS = 500

export function Select({
  label,
  options,
  value,
  defaultValue = null,
  onChange,
  placeholder = 'Choose an option',
  description,
  message,
  status = 'default',
  required,
  optional = false,
  optionalLabel = 'Optional',
  disabled = false,
  readOnly = false,
  name,
  id,
  defaultOpen = false,
  className,
}: SelectProps) {
  const generatedId = useId()
  const triggerId = id ?? generatedId
  const labelId = `${triggerId}-label`
  const listboxId = `${triggerId}-listbox`
  const optionId = (index: number) => `${triggerId}-option-${index}`
  const descriptionId = description ? `${triggerId}-description` : undefined
  const messageId = message ? `${triggerId}-message` : undefined

  const [innerValue, setInnerValue] = useState<string | null>(defaultValue)
  const selectedValue = value !== undefined ? value : innerValue
  const selectedIndex = options.findIndex((o) => o.value === selectedValue)
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : undefined

  const interactive = !disabled && !readOnly
  const [open, setOpen] = useState(defaultOpen && interactive)
  // With defaultOpen the list starts on the selected option, or the first enabled one.
  const [activeIndex, setActiveIndex] = useState(() => {
    if (!open) return -1
    if (selectedIndex >= 0 && !options[selectedIndex].disabled) return selectedIndex
    return options.findIndex((o) => !o.disabled)
  })

  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const typeahead = useRef({ text: '', timer: 0 })

  const enabled = (index: number) => index >= 0 && index < options.length && !options[index].disabled

  /** Nearest enabled option from `start`, stepping by `step`; stays put at the ends. */
  const findEnabled = (start: number, step: 1 | -1, fallback: number) => {
    for (let i = start; i >= 0 && i < options.length; i += step) if (enabled(i)) return i
    return fallback
  }
  const first = () => findEnabled(0, 1, -1)
  const last = () => findEnabled(options.length - 1, -1, -1)

  const openList = (index?: number) => {
    if (!interactive) return
    setOpen(true)
    setActiveIndex(index ?? (enabled(selectedIndex) ? selectedIndex : first()))
  }

  const close = () => {
    setOpen(false)
    setActiveIndex(-1)
  }

  const select = (index: number) => {
    if (!enabled(index)) return
    const option = options[index]
    if (value === undefined) setInnerValue(option.value)
    if (option.value !== selectedValue) onChange?.(option.value, option)
    close()
    triggerRef.current?.focus()
  }

  // Keep the active option in view while moving through a long list.
  useEffect(() => {
    if (!open || activeIndex < 0) return
    document.getElementById(optionId(activeIndex))?.scrollIntoView?.({ block: 'nearest' })
    // optionId only depends on triggerId, which never changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, activeIndex])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close()
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  /** Jumps to the next option whose label starts with the typed text. */
  const handleTypeahead = (char: string) => {
    const state = typeahead.current
    window.clearTimeout(state.timer)
    state.text += char.toLowerCase()
    state.timer = window.setTimeout(() => (state.text = ''), TYPEAHEAD_MS)

    // Repeating one letter cycles through options with that letter.
    const repeated = state.text.split('').every((c) => c === state.text[0])
    const query = repeated ? state.text[0] : state.text
    const from = open ? activeIndex : selectedIndex
    const start = state.text.length === 1 || repeated ? from + 1 : Math.max(from, 0)
    for (let n = 0; n < options.length; n++) {
      const i = (start + n) % options.length
      if (enabled(i) && options[i].label.toLowerCase().startsWith(query)) {
        if (open) setActiveIndex(i)
        else openList(i)
        return
      }
    }
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!interactive) return
    const { key, altKey } = event

    if (!open) {
      const actions: Record<string, () => void> = {
        ArrowDown: () => openList(),
        ArrowUp: () => openList(),
        Enter: () => openList(),
        ' ': () => openList(),
        Home: () => openList(first()),
        End: () => openList(last()),
      }
      if (actions[key]) {
        event.preventDefault()
        actions[key]()
      } else if (key.length === 1 && !event.ctrlKey && !event.metaKey && !altKey) {
        handleTypeahead(key)
      }
      return
    }

    switch (key) {
      case 'ArrowDown':
        event.preventDefault()
        setActiveIndex((i) => findEnabled(i + 1, 1, i))
        break
      case 'ArrowUp':
        event.preventDefault()
        if (altKey) select(activeIndex)
        else setActiveIndex((i) => findEnabled(i - 1, -1, i))
        break
      case 'Home':
        event.preventDefault()
        setActiveIndex(first())
        break
      case 'End':
        event.preventDefault()
        setActiveIndex(last())
        break
      case 'PageDown':
        event.preventDefault()
        setActiveIndex((i) => findEnabled(Math.min(i + PAGE, options.length - 1), -1, i))
        break
      case 'PageUp':
        event.preventDefault()
        setActiveIndex((i) => findEnabled(Math.max(i - PAGE, 0), 1, i))
        break
      case 'Enter':
        event.preventDefault()
        select(activeIndex)
        break
      case ' ':
        event.preventDefault()
        if (typeahead.current.text) handleTypeahead(' ')
        else select(activeIndex)
        break
      case 'Escape':
        event.preventDefault()
        close()
        break
      case 'Tab':
        // Picks the active option and lets focus move on.
        if (enabled(activeIndex)) select(activeIndex)
        else close()
        break
      default:
        if (key.length === 1 && !event.ctrlKey && !event.metaKey && !altKey) handleTypeahead(key)
    }
  }

  const effectiveStatus = disabled || readOnly ? 'default' : status

  const classes = [
    'form-field',
    'select',
    `form-field--${effectiveStatus}`,
    readOnly && 'form-field--read-only',
    disabled && 'form-field--disabled',
    open && 'select--open',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div ref={rootRef} className={classes}>
      <div className="form-field__header">
        <div className="form-field__label-row">
          {/* A div with role=combobox is not labelable, so the label focuses it by hand. */}
          <label id={labelId} className="form-field__label" onClick={() => triggerRef.current?.focus()}>
            {label}
            {required && (
              <span className="form-field__required" aria-hidden="true">
                *
              </span>
            )}
          </label>
          {optional && !required && <span className="form-field__optional">{optionalLabel}</span>}
        </div>
        {description && (
          <p id={descriptionId} className="form-field__description">
            {description}
          </p>
        )}
      </div>

      <div className="select__anchor">
        <div className="form-field__field" onClick={() => (open ? close() : openList())}>
          <div
            ref={triggerRef}
            id={triggerId}
            role="combobox"
            tabIndex={disabled ? -1 : 0}
            className="form-field__control select__trigger"
            aria-labelledby={labelId}
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-controls={listboxId}
            aria-activedescendant={open && activeIndex >= 0 ? optionId(activeIndex) : undefined}
            aria-describedby={[descriptionId, messageId].filter(Boolean).join(' ') || undefined}
            aria-invalid={effectiveStatus === 'error' || undefined}
            aria-required={required || undefined}
            aria-readonly={readOnly || undefined}
            aria-disabled={disabled || undefined}
            onKeyDown={handleKeyDown}
          >
            <span className={selectedOption ? 'select__value' : 'select__value select__value--placeholder'}>
              {selectedOption?.label ?? placeholder}
            </span>
          </div>
          <span className="form-field__chevron" aria-hidden="true">
            <Icon name={readOnly ? 'lock' : open ? 'chevron-up' : 'chevron-down'} size={16} />
          </span>
        </div>

        {open && (
          <ul ref={listRef} id={listboxId} role="listbox" aria-labelledby={labelId} className="select__listbox">
            {options.map((option, index) => (
              <MenuItem
                key={option.value}
                as="li"
                id={optionId(index)}
                role="option"
                aria-selected={index === selectedIndex}
                aria-disabled={option.disabled || undefined}
                label={option.label}
                meta={option.meta}
                icon={option.icon}
                selected={index === selectedIndex}
                active={index === activeIndex}
                disabled={option.disabled}
                // Keep focus on the combobox while clicking.
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => select(index)}
              />
            ))}
          </ul>
        )}
      </div>

      {message && (
        <div className="form-field__message-row">
          <p id={messageId} className="form-field__message">
            {message}
          </p>
        </div>
      )}

      {name && <input type="hidden" name={name} value={selectedValue ?? ''} />}
    </div>
  )
}
