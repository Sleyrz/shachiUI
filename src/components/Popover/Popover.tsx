import {
  useEffect,
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react'
import { Button, type ButtonProps } from '../Button/Button'
import { Icon } from '../Icon/Icon'
import './Popover.css'

export type PopoverPlacement = 'top' | 'right' | 'bottom' | 'left'

export type PopoverTone = 'default' | 'danger'

export type PopoverCloseReason = 'close-button' | 'cancel-button' | 'escape' | 'outside' | 'trigger'

/** Props to spread on the trigger button. */
export type PopoverTriggerProps = {
  ref: Ref<HTMLButtonElement>
  onClick: () => void
  'aria-haspopup': 'dialog'
  'aria-expanded': boolean
  'aria-controls': string | undefined
}

export type PopoverProps = Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'children'> & {
  /** Renders the element that opens the popover. Spread the given props on a button. */
  trigger: (props: PopoverTriggerProps) => ReactNode
  /** Whether the popover is shown (controlled). */
  open?: boolean
  /** Whether the popover is shown on first render (uncontrolled). */
  defaultOpen?: boolean
  /** Called when the popover wants to open or close. */
  onOpenChange?: (open: boolean, reason?: PopoverCloseReason) => void
  /** Side of the trigger the popover appears on. */
  placement?: PopoverPlacement
  title: ReactNode
  /** Short text under the title. */
  description?: ReactNode
  /** Body content, e.g. switches. A divider separates it from the footer. */
  children?: ReactNode
  /** `danger` gives the main action the danger style and focuses Cancel on open. */
  tone?: PopoverTone
  /** Label of the main action. Leave out for no main action. */
  confirmLabel?: ReactNode
  onConfirm?: () => void
  /** Extra props for the main action button. */
  confirmProps?: Omit<ButtonProps, 'children' | 'onClick'>
  /** Label of the secondary action. Closes the popover unless `onSecondary` is given. */
  secondaryLabel?: ReactNode
  onSecondary?: () => void
  /**
   * Replaces the default footer. Mark an element with `data-autofocus` to give
   * it focus when the popover opens.
   */
  footer?: ReactNode
  showClose?: boolean
  closeLabel?: string
  /** Class name of the popover card (`className` goes on the wrapper around trigger and card). */
  popoverClassName?: string
}

const arrowPaths: Record<PopoverPlacement, { viewBox: string; d: string }> = {
  // The arrow points from the card towards the trigger.
  top: { viewBox: '0 0 16 9', d: 'M0 0L8 8L16 0' },
  bottom: { viewBox: '0 0 16 9', d: 'M0 9L8 1L16 9' },
  right: { viewBox: '0 0 9 16', d: 'M9 0L1 8L9 16' },
  left: { viewBox: '0 0 9 16', d: 'M0 0L8 8L0 16' },
}

export function Popover({
  trigger,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  placement = 'bottom',
  title,
  description,
  children,
  tone = 'default',
  confirmLabel,
  onConfirm,
  confirmProps,
  secondaryLabel,
  onSecondary,
  footer,
  showClose = true,
  closeLabel = 'Close',
  popoverClassName,
  className,
  ...props
}: PopoverProps) {
  const [innerOpen, setInnerOpen] = useState(defaultOpen)
  const open = openProp ?? innerOpen
  const rootRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const popoverId = useId()
  const titleId = useId()
  const descriptionId = useId()
  const isDanger = tone === 'danger'

  const setOpen = (next: boolean, reason?: PopoverCloseReason) => {
    if (openProp === undefined) setInnerOpen(next)
    onOpenChange?.(next, reason)
  }

  const close = (reason: PopoverCloseReason, returnFocus = true) => {
    setOpen(false, reason)
    if (returnFocus) triggerRef.current?.focus()
  }

  // Move focus into the card when it opens.
  useEffect(() => {
    if (!open) return
    const card = cardRef.current
    if (!card || card.contains(document.activeElement)) return
    const target = card.querySelector<HTMLElement>('[data-autofocus]') ?? card
    target.focus()
  }, [open])

  // A press outside closes it. Focus goes back to the trigger unless the press
  // moved focus somewhere else.
  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current?.contains(event.target as Node)) return
      setOpen(false, 'outside')
      // Check once the press has finished moving focus (mousedown default action).
      const restoreFocus = () =>
        setTimeout(() => {
          const active = document.activeElement
          if (!active || active === document.body) triggerRef.current?.focus()
        })
      document.addEventListener('pointerup', restoreFocus, { once: true })
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
    // setOpen only changes with the props it reads; listening again on each render is not needed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const defaultFooter =
    secondaryLabel != null || confirmLabel != null ? (
      <>
        {secondaryLabel != null && (
          <Button
            variant="ghost"
            size="small"
            data-autofocus={isDanger || undefined}
            onClick={onSecondary ?? (() => close('cancel-button'))}
          >
            {secondaryLabel}
          </Button>
        )}
        {confirmLabel != null && (
          <Button variant={isDanger ? 'danger' : 'primary'} size="small" {...confirmProps} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        )}
      </>
    ) : null
  const footerContent = footer ?? defaultFooter

  const arrow = arrowPaths[placement]

  return (
    <div
      ref={rootRef}
      className={['popover-anchor', className].filter(Boolean).join(' ')}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          event.stopPropagation()
          close('escape')
        }
      }}
      {...props}
    >
      {trigger({
        ref: triggerRef,
        onClick: () => (open ? close('trigger', false) : setOpen(true)),
        'aria-haspopup': 'dialog',
        'aria-expanded': open,
        'aria-controls': open ? popoverId : undefined,
      })}

      {open && (
        <div
          ref={cardRef}
          id={popoverId}
          role="dialog"
          aria-modal="false"
          aria-labelledby={titleId}
          aria-describedby={description != null ? descriptionId : undefined}
          tabIndex={-1}
          className={['popover', `popover--${placement}`, popoverClassName].filter(Boolean).join(' ')}
        >
          <svg className="popover__arrow" viewBox={arrow.viewBox} aria-hidden="true" focusable="false">
            <path d={arrow.d} />
          </svg>

          <div className="popover__header">
            <h2 id={titleId} className="popover__title">
              {title}
            </h2>
            {showClose && (
              <button type="button" className="popover__close" aria-label={closeLabel} onClick={() => close('close-button')}>
                <Icon name="x" size={16} />
              </button>
            )}
          </div>

          {description != null && (
            <p id={descriptionId} className="popover__description">
              {description}
            </p>
          )}

          {children != null && <div className="popover__body">{children}</div>}

          {footerContent != null && <div className="popover__footer">{footerContent}</div>}
        </div>
      )}
    </div>
  )
}
