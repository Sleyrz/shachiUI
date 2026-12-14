import { useEffect, useId, useRef, useState, type HTMLAttributes, type ReactNode } from 'react'
import './Tooltip.css'

export type TooltipPlacement = 'top' | 'right' | 'bottom' | 'left'

/** Props to spread on the element the tooltip explains. */
export type TooltipTriggerProps = {
  'aria-describedby': string | undefined
}

export type TooltipProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children' | 'title'> & {
  /** Renders the element the tooltip belongs to. Spread the given props on it. */
  trigger: (props: TooltipTriggerProps) => ReactNode
  /** Short text, e.g. "Copy link". With `description` it becomes the bold title. */
  label: ReactNode
  /** Keyboard shortcut shown next to the label, e.g. "Ctrl+C". Not shown with `description`. */
  shortcut?: ReactNode
  /** Longer explanation under the label. Makes the tooltip a 240px wide card. */
  description?: ReactNode
  /** Side of the trigger the tooltip appears on. */
  placement?: TooltipPlacement
  /** Whether the tooltip is shown (controlled). */
  open?: boolean
  /** Whether the tooltip is shown on first render (uncontrolled). */
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Milliseconds the pointer rests on the trigger before the tooltip opens. Focus opens it at once. */
  delay?: number
  /** Never opens. */
  disabled?: boolean
  /** Class name of the tooltip bubble (`className` goes on the wrapper around trigger and bubble). */
  tooltipClassName?: string
}

const arrowPaths: Record<TooltipPlacement, { viewBox: string; d: string }> = {
  // The arrow points from the bubble towards the trigger.
  top: { viewBox: '0 0 12 6', d: 'M0 0H12L6 6Z' },
  bottom: { viewBox: '0 0 12 6', d: 'M0 6H12L6 0Z' },
  right: { viewBox: '0 0 6 12', d: 'M6 0V12L0 6Z' },
  left: { viewBox: '0 0 6 12', d: 'M0 0V12L6 6Z' },
}

/** Grace period so the pointer can cross the gap from trigger to bubble. */
const CLOSE_DELAY = 100

export function Tooltip({
  trigger,
  label,
  shortcut,
  description,
  placement = 'top',
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  delay = 300,
  disabled = false,
  tooltipClassName,
  className,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  ...props
}: TooltipProps) {
  const [innerOpen, setInnerOpen] = useState(defaultOpen)
  const open = !disabled && (openProp ?? innerOpen)
  const tooltipId = useId()
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const hasDescription = description != null

  const setOpen = (next: boolean) => {
    clearTimeout(timer.current)
    if (next === open || (next && disabled)) return
    if (openProp === undefined) setInnerOpen(next)
    onOpenChange?.(next)
  }

  const schedule = (next: boolean, ms: number) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setOpen(next), ms)
  }

  useEffect(() => () => clearTimeout(timer.current), [])

  // Esc closes it wherever focus is, also when it was opened by hover.
  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
    // setOpen only changes with the props it reads; listening again on each render is not needed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const arrow = arrowPaths[placement]

  return (
    <span
      className={['tooltip-anchor', className].filter(Boolean).join(' ')}
      onPointerEnter={(event) => {
        if (event.pointerType !== 'touch') schedule(true, open ? 0 : delay)
        onPointerEnter?.(event)
      }}
      onPointerLeave={(event) => {
        schedule(false, CLOSE_DELAY)
        onPointerLeave?.(event)
      }}
      onFocus={(event) => {
        // Only keyboard focus: a click on the trigger should not pop the tooltip up.
        if ((event.target as HTMLElement).matches(':focus-visible')) setOpen(true)
        onFocus?.(event)
      }}
      onBlur={(event) => {
        setOpen(false)
        onBlur?.(event)
      }}
      {...props}
    >
      {trigger({ 'aria-describedby': open ? tooltipId : undefined })}

      {open && (
        <span
          id={tooltipId}
          role="tooltip"
          className={[
            'tooltip',
            `tooltip--${placement}`,
            hasDescription ? 'tooltip--description' : 'tooltip--label',
            tooltipClassName,
          ]
            .filter(Boolean)
            .join(' ')}
        >
          <svg className="tooltip__arrow" viewBox={arrow.viewBox} aria-hidden="true" focusable="false">
            <path d={arrow.d} />
          </svg>

          {hasDescription ? (
            <>
              <span className="tooltip__title">{label}</span>
              <span className="tooltip__description">{description}</span>
            </>
          ) : (
            <>
              <span className="tooltip__label">{label}</span>
              {shortcut != null && <kbd className="tooltip__shortcut">{shortcut}</kbd>}
            </>
          )}
        </span>
      )}
    </span>
  )
}
