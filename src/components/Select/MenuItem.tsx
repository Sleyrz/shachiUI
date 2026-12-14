import { createElement, type HTMLAttributes, type ReactNode, type Ref } from 'react'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/icons'
import './MenuItem.css'

export type MenuItemProps = HTMLAttributes<HTMLElement> & {
  /** Element to render: `li` in a listbox, `button` in a menu. */
  as?: 'div' | 'li' | 'button'
  label: ReactNode
  /** Second line in small type, e.g. "SKM · 17 min". */
  meta?: ReactNode
  icon?: IconName | ReactNode
  /** Current value of a Select: tinted, with a check mark. */
  selected?: boolean
  /** Keyboard-active row (focus state in Figma). */
  active?: boolean
  disabled?: boolean
  /** Destructive action, in red. */
  danger?: boolean
  ref?: Ref<HTMLElement>
}

export function MenuItem({
  as = 'div',
  label,
  meta,
  icon,
  selected = false,
  active = false,
  disabled = false,
  danger = false,
  className,
  ...props
}: MenuItemProps) {
  const classes = [
    'menu-item',
    selected && 'menu-item--selected',
    active && 'menu-item--active',
    disabled && 'menu-item--disabled',
    danger && 'menu-item--danger',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const iconNode = typeof icon === 'string' ? <Icon name={icon as IconName} size={16} /> : icon

  return createElement(
    as,
    {
      className: classes,
      ...(as === 'button' ? { type: 'button', disabled } : { 'aria-disabled': disabled || undefined }),
      ...props,
    },
    iconNode && (
      <span className="menu-item__icon" aria-hidden="true">
        {iconNode}
      </span>
    ),
    <span className="menu-item__text">
      <span className="menu-item__label">{label}</span>
      {meta && <span className="menu-item__meta">{meta}</span>}
    </span>,
    selected && (
      <span className="menu-item__check" aria-hidden="true">
        <Icon name="check" size={16} />
      </span>
    ),
  )
}

/** The 1 px line between groups of menu items. */
export function MenuDivider() {
  return <div role="separator" className="menu-divider" />
}
