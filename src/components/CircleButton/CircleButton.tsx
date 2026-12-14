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
  'aria-label': string
  variant?: CircleButtonStyle
  color?: CircleButtonColor
  size?: CircleButtonSize
  selected?: boolean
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
