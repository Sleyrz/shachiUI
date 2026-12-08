import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Icon } from '../Icon/Icon'
import './Button.css'

export type ButtonVariant =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'ghost'
  | 'danger'
  | 'info'
  | 'success'
  | 'warning'
  | 'disabled'

export type ButtonSize = 'small' | 'medium' | 'large'

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  size?: ButtonSize
  /** Show an icon before the label. */
  withIcon?: boolean
  /** Render only the icon (pass `aria-label` for accessibility). */
  onlyIcon?: boolean
  /** Custom icon; defaults to the plus icon from the design. */
  icon?: ReactNode
}

export function Button({
  variant = 'default',
  size = 'medium',
  withIcon = false,
  onlyIcon = false,
  icon,
  className,
  disabled,
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || variant === 'disabled'
  const resolvedVariant = isDisabled ? 'disabled' : variant
  const showIcon = withIcon || onlyIcon
  const iconNode = icon ?? <Icon name="plus" size="medium" />

  const classes = [
    'button',
    `button--${resolvedVariant}`,
    `button--${size}`,
    onlyIcon && 'button--only-icon',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button type={type} className={classes} disabled={isDisabled} {...props}>
      {showIcon && <span className="button__icon">{iconNode}</span>}
      {!onlyIcon && children}
    </button>
  )
}
