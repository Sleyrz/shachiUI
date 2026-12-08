import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Icon } from '../Icon/Icon'
import './CircleButton.css'

export type CircleButtonStyle = 'solid' | 'ghost' | 'outline'

export type CircleButtonColor =
  | 'primary'
  | 'neutral'
  | 'secondary'
  | 'warning'
  | 'danger'
  | 'info'
  | 'success'

export type CircleButtonSize = 'small' | 'medium' | 'large'

export type CircleButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'color'> & {
  /** Accessible name for the icon action (the button has no visible text). */
  'aria-label': string
  /** Figma "Style": Solid, Ghost or Outline. */
  variant?: CircleButtonStyle
  color?: CircleButtonColor
  /** small = 32px, medium = 40px, large = 48px. */
  size?: CircleButtonSize
  /**
   * Toggle state. Leave undefined for a regular action button; pass true/false
   * to make it a toggle (sets `aria-pressed`).
   */
  selected?: boolean
  /** Custom icon; defaults to the plus icon from the design. */
  icon?: ReactNode
}

export function CircleButton({
  variant = 'solid',
  color = 'primary',
  size = 'medium',
  selected,
  icon,
  className,
  type = 'button',
  ...props
}: CircleButtonProps) {
  const classes = [
    'circle-button',
    `circle-button--${variant}`,
    `circle-button--${color}`,
    `circle-button--${size}`,
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button type={type} className={classes} aria-pressed={selected} {...props}>
      <span className="circle-button__icon">{icon ?? <Icon name="plus" size="medium" />}</span>
    </button>
  )
}
