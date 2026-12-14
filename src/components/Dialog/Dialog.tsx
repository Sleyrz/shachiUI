import { useEffect, useId, useRef, type DialogHTMLAttributes, type MouseEvent, type ReactNode } from 'react'
import { Button, type ButtonProps } from '../Button/Button'
import { Icon } from '../Icon/Icon'
import './Dialog.css'

export type DialogTone = 'default' | 'danger'

export type DialogLayout = 'auto' | 'desktop' | 'mobile'

export type DialogCloseReason = 'close-button' | 'cancel-button' | 'escape' | 'backdrop'

export type DialogProps = Omit<DialogHTMLAttributes<HTMLDialogElement>, 'title' | 'open' | 'onClose'> & {
  /** Whether the dialog is shown. */
  open: boolean
  /** Called when the user dismisses the dialog: close button, Cancel, Esc or a click outside. */
  onClose?: (reason: DialogCloseReason) => void
  title: ReactNode
  /** Short text under the title. */
  description?: ReactNode
  /** Body content, e.g. form fields. A divider separates it from the footer. */
  children?: ReactNode
  /** `danger` adds the warning icon, a danger confirm button and role="alertdialog". */
  tone?: DialogTone
  /**
   * `auto`: desktop layout, and the mobile layout below 480 px
   * (stacked full-width buttons, main action on top). The other values force one layout.
   */
  layout?: DialogLayout
  /** Label of the main action. Leave out for no main action. */
  confirmLabel?: ReactNode
  onConfirm?: () => void
  /** Extra props for the main action button, e.g. `type: 'submit', form: 'my-form'`. */
  confirmProps?: Omit<ButtonProps, 'children' | 'onClick'>
  /** Label of the dismiss action. Leave out for no dismiss button in the footer. */
  cancelLabel?: ReactNode
  /**
   * Replaces the default footer (cancel and confirm buttons). Mark an element
   * with `data-autofocus` to give it focus when the dialog opens.
   */
  footer?: ReactNode
  showClose?: boolean
  closeLabel?: string
  /** Close when the backdrop is clicked. Defaults to false for `danger`. */
  closeOnBackdropClick?: boolean
  /**
   * `false` renders the dialog in place, without a backdrop or focus trap.
   * Meant for previews and documentation.
   */
  modal?: boolean
}

export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  tone = 'default',
  layout = 'auto',
  confirmLabel,
  onConfirm,
  confirmProps,
  cancelLabel,
  footer,
  showClose = true,
  closeLabel = 'Close',
  closeOnBackdropClick,
  modal = true,
  className,
  onCancel,
  onClick,
  ...props
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()
  const isDanger = tone === 'danger'
  const backdropCloses = closeOnBackdropClick ?? !isDanger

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
    // A click on the <dialog> itself, not its content, is a click on the backdrop.
    if (modal && backdropCloses && event.target === event.currentTarget) onClose?.('backdrop')
  }

  const classes = ['dialog', `dialog--${layout}`, isDanger && 'dialog--danger', !modal && 'dialog--inline', className]
    .filter(Boolean)
    .join(' ')

  const defaultFooter =
    cancelLabel != null || confirmLabel != null ? (
      <>
        {cancelLabel != null && (
          // In a destructive dialog the safe choice gets focus first.
          <Button variant="ghost" data-autofocus={isDanger || undefined} onClick={() => onClose?.('cancel-button')}>
            {cancelLabel}
          </Button>
        )}
        {confirmLabel != null && (
          <Button variant={isDanger ? 'danger' : 'primary'} {...confirmProps} onClick={onConfirm}>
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
      role={isDanger ? 'alertdialog' : undefined}
      aria-modal={modal ? true : undefined}
      aria-labelledby={titleId}
      aria-describedby={description != null ? descriptionId : undefined}
      open={modal ? undefined : true}
      onCancel={(event) => {
        onCancel?.(event)
        // Keep the dialog in sync with `open`: the parent decides whether it closes.
        event.preventDefault()
        onClose?.('escape')
      }}
      onClick={handleClick}
      {...props}
    >
      <div className="dialog__panel">
        <div className="dialog__heading">
          <div className="dialog__header">
            {isDanger && (
              <span className="dialog__icon" aria-hidden="true">
                <Icon name="alert-triangle" size={16} />
              </span>
            )}
            <h2 id={titleId} className="dialog__title">
              {title}
            </h2>
            {showClose && (
              <button
                type="button"
                className="dialog__close"
                aria-label={closeLabel}
                onClick={() => onClose?.('close-button')}
              >
                <Icon name="x" size={16} />
              </button>
            )}
          </div>
          {description != null && (
            <p id={descriptionId} className="dialog__description">
              {description}
            </p>
          )}
        </div>

        {children != null && <div className="dialog__body">{children}</div>}

        {footerContent != null && <div className="dialog__footer">{footerContent}</div>}
      </div>
    </dialog>
  )
}
