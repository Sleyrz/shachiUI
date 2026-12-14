import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react'
import { Button, type ButtonProps } from '../Button/Button'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/icons'
import './Toast.css'

export type ToastTone = 'info' | 'warning' | 'success' | 'error'

export type ToastCloseReason = 'close-button' | 'timeout' | 'escape'

export type ToastProps = Omit<HTMLAttributes<HTMLDivElement>, 'title'> & {
  tone?: ToastTone
  title: ReactNode
  /** Short text under the title. */
  message?: ReactNode
  /** Label of the action button, e.g. "Retry". Leave out for no action. */
  actionLabel?: ReactNode
  onAction?: () => void
  /** Extra props for the action button. */
  actionProps?: Omit<ButtonProps, 'children' | 'onClick' | 'variant'>
  /** Called when the toast wants to close. Without it there is no close button and no timeout. */
  onClose?: (reason: ToastCloseReason) => void
  showClose?: boolean
  closeLabel?: string
  /**
   * Milliseconds before an info or success toast closes itself; `null` keeps it.
   * Warning and error toasts stay until dismissed. The timer pauses while the
   * pointer or focus is on the toast.
   */
  duration?: number | null
  /** Replaces the tone's icon. */
  icon?: IconName | ReactNode
}

const toneIcons: Record<ToastTone, IconName> = {
  info: 'info-circle',
  warning: 'alert-triangle',
  success: 'circle-check',
  error: 'xbox-x',
}

const toneButtons: Record<ToastTone, ButtonProps['variant']> = {
  info: 'info',
  warning: 'warning',
  success: 'success',
  error: 'danger',
}

export function Toast({
  tone = 'info',
  title,
  message,
  actionLabel,
  onAction,
  actionProps,
  onClose,
  showClose = true,
  closeLabel = 'Dismiss',
  duration = 5000,
  icon,
  className,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  onKeyDown,
  ...props
}: ToastProps) {
  const [paused, setPaused] = useState({ pointer: false, focus: false })
  const isPaused = paused.pointer || paused.focus
  const persists = tone === 'warning' || tone === 'error'
  const timeout = persists || onClose == null ? null : duration

  // Keep the latest onClose without restarting the timer on every render.
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  })

  // Pausing restarts the full duration, so the reader gets the whole time again.
  useEffect(() => {
    if (timeout == null || isPaused) return
    const id = setTimeout(() => onCloseRef.current?.('timeout'), timeout)
    return () => clearTimeout(id)
  }, [timeout, isPaused])

  const iconNode = icon == null ? <Icon name={toneIcons[tone]} size={16} /> : typeof icon === 'string' ? <Icon name={icon as IconName} size={16} /> : icon

  return (
    <div
      // Error interrupts; the rest wait for the screen reader to finish.
      role={tone === 'error' ? 'alert' : 'status'}
      aria-atomic="true"
      className={['toast', `toast--${tone}`, className].filter(Boolean).join(' ')}
      onPointerEnter={(event) => {
        setPaused((p) => ({ ...p, pointer: true }))
        onPointerEnter?.(event)
      }}
      onPointerLeave={(event) => {
        setPaused((p) => ({ ...p, pointer: false }))
        onPointerLeave?.(event)
      }}
      onFocus={(event) => {
        setPaused((p) => ({ ...p, focus: true }))
        onFocus?.(event)
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPaused((p) => ({ ...p, focus: false }))
        onBlur?.(event)
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && onClose) {
          event.stopPropagation()
          onClose('escape')
        }
        onKeyDown?.(event)
      }}
      {...props}
    >
      <span className="toast__icon" aria-hidden="true">
        {iconNode}
      </span>

      <div className="toast__body">
        <p className="toast__title">{title}</p>
        {message != null && <p className="toast__message">{message}</p>}
        {actionLabel != null && (
          <div className="toast__actions">
            <Button variant={toneButtons[tone]} size="small" {...actionProps} onClick={onAction}>
              {actionLabel}
            </Button>
          </div>
        )}
      </div>

      {showClose && onClose != null && (
        <button type="button" className="toast__close" aria-label={closeLabel} onClick={() => onClose('close-button')}>
          <Icon name="x" size={16} />
        </button>
      )}
    </div>
  )
}
