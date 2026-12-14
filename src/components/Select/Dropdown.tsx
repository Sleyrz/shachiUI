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
import { MenuDivider, MenuItem } from './MenuItem'
import './Dropdown.css'

export type DropdownAction = {
  id: string
  label: string
  meta?: ReactNode
  icon?: IconName | ReactNode
  disabled?: boolean
  /** Destructive action, shown in red. */
  danger?: boolean
  onSelect?: () => void
}

/** An action, or `'divider'` for a line between groups. */
export type DropdownItem = DropdownAction | 'divider'

export type DropdownProps = {
  /** Text on the trigger button. */
  label: ReactNode
  items: DropdownItem[]
  /** Called with the action's id after its own `onSelect`. */
  onAction?: (id: string) => void
  disabled?: boolean
  /** Which edge of the trigger the menu lines up with. */
  align?: 'start' | 'end'
  /** Opens the menu on first render. */
  defaultOpen?: boolean
  id?: string
  className?: string
}

const isAction = (item: DropdownItem): item is DropdownAction => item !== 'divider'

export function Dropdown({
  label,
  items,
  onAction,
  disabled = false,
  align = 'start',
  defaultOpen = false,
  id,
  className,
}: DropdownProps) {
  const generatedId = useId()
  const triggerId = id ?? generatedId
  const menuId = `${triggerId}-menu`

  const [open, setOpen] = useState(defaultOpen && !disabled)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  /** Which item to focus once the menu has rendered. */
  const pendingFocus = useRef<'first' | 'last' | null>(null)
  const typeahead = useRef({ text: '', timer: 0 })

  const menuItems = () =>
    Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)') ?? [])

  const openMenu = (focus: 'first' | 'last') => {
    if (disabled) return
    pendingFocus.current = focus
    setOpen(true)
  }

  const close = (returnFocus: boolean) => {
    setOpen(false)
    if (returnFocus) triggerRef.current?.focus()
  }

  useEffect(() => {
    if (!open || !pendingFocus.current) return
    const list = menuItems()
    ;(pendingFocus.current === 'first' ? list[0] : list[list.length - 1])?.focus()
    pendingFocus.current = null
  }, [open])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  const run = (action: DropdownAction) => {
    if (action.disabled) return
    close(true)
    action.onSelect?.()
    onAction?.(action.id)
  }

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      openMenu('first')
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      openMenu('last')
    }
  }

  const handleMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const list = menuItems()
    const current = list.indexOf(document.activeElement as HTMLButtonElement)
    const focusAt = (i: number) => list[(i + list.length) % list.length]?.focus()

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        focusAt(current + 1)
        break
      case 'ArrowUp':
        event.preventDefault()
        focusAt(current - 1)
        break
      case 'Home':
        event.preventDefault()
        focusAt(0)
        break
      case 'End':
        event.preventDefault()
        focusAt(list.length - 1)
        break
      case 'Escape':
        event.preventDefault()
        close(true)
        break
      case 'Tab':
        close(false)
        break
      default:
        if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
          const state = typeahead.current
          window.clearTimeout(state.timer)
          state.text += event.key.toLowerCase()
          state.timer = window.setTimeout(() => (state.text = ''), 500)
          for (let n = 1; n <= list.length; n++) {
            const item = list[(current + n) % list.length]
            if (item.textContent?.trim().toLowerCase().startsWith(state.text)) {
              item.focus()
              break
            }
          }
        }
    }
  }

  const classes = [
    'dropdown',
    open && 'dropdown--open',
    disabled && 'dropdown--disabled',
    align === 'end' && 'dropdown--align-end',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div ref={rootRef} className={classes}>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        className="dropdown__trigger"
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => (open ? close(false) : openMenu('first'))}
        onKeyDown={handleTriggerKeyDown}
      >
        <span className="dropdown__label">{label}</span>
        <Icon name={open ? 'chevron-up' : 'chevron-down'} size={16} />
      </button>

      {open && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-labelledby={triggerId}
          className="dropdown__menu"
          onKeyDown={handleMenuKeyDown}
        >
          {items.map((item, index) =>
            isAction(item) ? (
              <MenuItem
                key={item.id}
                as="button"
                role="menuitem"
                tabIndex={-1}
                label={item.label}
                meta={item.meta}
                icon={item.icon}
                disabled={item.disabled}
                danger={item.danger}
                onClick={() => run(item)}
              />
            ) : (
              <MenuDivider key={`divider-${index}`} />
            ),
          )}
        </div>
      )}
    </div>
  )
}
