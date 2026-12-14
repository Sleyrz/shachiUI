import type { HTMLAttributes, ReactNode } from 'react'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/icons'
import './Badge.css'

export type BadgeVariant = 'outline' | 'solid' | 'ghost'

export type BadgeColor = 'sea' | 'eco' | 'neutral' | 'success' | 'warning' | 'danger' | 'info'

export type BadgeProps = Omit<HTMLAttributes<HTMLSpanElement>, 'color'> & {
  variant?: BadgeVariant
  color?: BadgeColor
  icon?: IconName | ReactNode
  dot?: boolean
  onDismiss?: () => void
  dismissLabel?: string
  disabled?: boolean
  children: ReactNode
}

export function Badge({
  variant = 'outline',
  color = 'sea',
  icon,
  dot = true,
  onDismiss,
  dismissLabel,
  disabled = false,
  className,
  children,
  ...props
}: BadgeProps) {
  const isGhost = variant === 'ghost'
  const dismissible = Boolean(onDismiss)
  const glyph = isGhost ? 16 : 12

  const classes = [
    'badge',
    `badge--${variant}`,
    `badge--${color}`,
    dismissible && 'badge--dismissible',
    disabled && 'badge--disabled',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const iconNode =
    typeof icon === 'string' ? <Icon name={icon as IconName} size={glyph} /> : icon

  return (
    <span className={classes} aria-disabled={disabled || undefined} {...props}>
      {isGhost && dot && <span className="badge__dot" aria-hidden="true" />}
      {iconNode && (
        <span className="badge__icon" aria-hidden="true">
          {iconNode}
        </span>
      )}
      <span className="badge__label">{children}</span>
      {dismissible && (
        <button
          type="button"
          className="badge__close"
          onClick={onDismiss}
          disabled={disabled}
          aria-label={
            dismissLabel ?? (typeof children === 'string' ? `Remove ${children}` : 'Remove')
          }
        >
          <Icon name="x" size={glyph} strokeWidth={isGhost ? 2 : 8 / 3} />
        </button>
      )}
    </span>
  )
}
