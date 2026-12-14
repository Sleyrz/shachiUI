import {
  useEffect,
  useId,
  useRef,
  useState,
  type DialogHTMLAttributes,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { Button, type ButtonProps } from '../Button/Button'
import { Icon } from '../Icon/Icon'
import './Drawer.css'

export type DrawerLayout = 'auto' | 'side' | 'sheet'

export type DrawerCloseReason = 'close-button' | 'escape' | 'backdrop' | 'drag'

export type DrawerProps = Omit<DialogHTMLAttributes<HTMLDialogElement>, 'title' | 'open' | 'onClose'> & {
  /** Whether the drawer is shown. */
  open: boolean
  /** Called when the user dismisses the drawer: close button, Esc, a click outside or dragging the sheet down. */
  onClose?: (reason: DrawerCloseReason) => void
  title: ReactNode
  /** Short text under the title. */
  description?: ReactNode
  /** Body content. Scrolls when it does not fit. */
  children?: ReactNode
  /**
   * `auto`: side panel on the right, and a bottom sheet below 480 px.
   * The other values force one layout.
   */
  layout?: DrawerLayout
  /** Label of the main action. Leave out for no main action. */
  confirmLabel?: ReactNode
  onConfirm?: () => void
  /** Extra props for the main action button, e.g. `type: 'submit', form: 'my-form'`. */
  confirmProps?: Omit<ButtonProps, 'children' | 'onClick'>
  /** Label of the secondary action, e.g. "Clear all", "Reset" or "Cancel". */
  secondaryLabel?: ReactNode
  onSecondary?: () => void
  /**
   * Replaces the default footer (secondary and main action). In the sheet
   * layout buttons stack full width, the last one on top.
   */
  footer?: ReactNode
  showClose?: boolean
  closeLabel?: string
  closeOnBackdropClick?: boolean
  /**
   * `false` renders the drawer in place, without a backdrop or focus trap.
   * Meant for previews and documentation.
   */
  modal?: boolean
}

/** Distance in px the sheet must be dragged down before it closes. */
const DRAG_CLOSE_THRESHOLD = 80

export function Drawer({
  open,
  onClose,
  title,
  description,
  children,
  layout = 'auto',
  confirmLabel,
  onConfirm,
  confirmProps,
  secondaryLabel,
  onSecondary,
  footer,
  showClose = true,
  closeLabel = 'Close',
  closeOnBackdropClick = true,
  modal = true,
  className,
  onCancel,
  onClick,
  ...props
}: DrawerProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()
  const drag = useRef<{ startY: number; pointerId: number } | null>(null)
  const [dragOffset, setDragOffset] = useState(0)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog || !modal) return
    if (open && !dialog.open) {
      dialog.showModal()
      // React handles autoFocus itself, so showModal() never sees it: move focus here.
      dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus()
    }
    if (!open && dialog.open) dialog.close()
  }, [open, modal])

  // Close the native dialog if the component unmounts while open.
  useEffect(() => {
    const dialog = ref.current
    return () => {
      if (dialog?.open) dialog.close()
    }
  }, [])

  const handleClick = (event: MouseEvent<HTMLDialogElement>) => {
    onClick?.(event)
    // A click on the <dialog> itself, not its panel, is a click on the backdrop.
    if (modal && closeOnBackdropClick && event.target === event.currentTarget) onClose?.('backdrop')
  }

  const startDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    drag.current = { startY: event.clientY, pointerId: event.pointerId }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const moveDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (drag.current?.pointerId !== event.pointerId) return
    setDragOffset(Math.max(0, event.clientY - drag.current.startY))
  }

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (drag.current?.pointerId !== event.pointerId) return
    const offset = Math.max(0, event.clientY - drag.current.startY)
    drag.current = null
    setDragOffset(0)
    if (event.type === 'pointerup' && offset >= DRAG_CLOSE_THRESHOLD) onClose?.('drag')
  }

  const classes = ['drawer', `drawer--${layout}`, !modal && 'drawer--inline', dragOffset > 0 && 'drawer--dragging', className]
    .filter(Boolean)
    .join(' ')

  const defaultFooter =
    secondaryLabel != null || confirmLabel != null ? (
      <>
        {secondaryLabel != null && (
          <Button variant="ghost" onClick={onSecondary}>
            {secondaryLabel}
          </Button>
        )}
        {confirmLabel != null && (
          <Button variant="primary" {...confirmProps} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        )}
      </>
    ) : null
  const footerContent = footer ?? defaultFooter

  if (!modal && !open) return null

  return (
    <dialog
      ref={ref}
      className={classes}
      aria-modal={modal ? true : undefined}
      aria-labelledby={titleId}
      aria-describedby={description != null ? descriptionId : undefined}
      open={modal ? undefined : true}
      onCancel={(event) => {
        onCancel?.(event)
        // Keep the drawer in sync with `open`: the parent decides whether it closes.
        event.preventDefault()
        onClose?.('escape')
      }}
      onClick={handleClick}
      {...props}
    >
      <div className="drawer__panel" style={dragOffset > 0 ? { transform: `translateY(${dragOffset}px)` } : undefined}>
        {/* Drag handle: sheet layout only. The close button is the accessible way out. */}
        <div
          className="drawer__handle-area"
          aria-hidden="true"
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <span className="drawer__handle" />
        </div>

        <div className="drawer__header">
          <div className="drawer__title-row">
            <h2 id={titleId} className="drawer__title">
              {title}
            </h2>
            {showClose && (
              <button
                type="button"
                className="drawer__close"
                aria-label={closeLabel}
                onClick={() => onClose?.('close-button')}
              >
                <Icon name="x" size={16} />
              </button>
            )}
          </div>
          {description != null && (
            <p id={descriptionId} className="drawer__description">
              {description}
            </p>
          )}
        </div>

        <div className="drawer__body">{children}</div>

        {footerContent != null && <div className="drawer__footer">{footerContent}</div>}
      </div>
    </dialog>
  )
}
