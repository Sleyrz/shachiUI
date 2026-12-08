import type { HTMLAttributes } from 'react'
import './Spinner.css'

export type SpinnerSize = 'xs' | 'sm' | 'md' | 'lg'

export type SpinnerTone = 'sea' | 'eco' | 'inverse'

export type SpinnerProps = Omit<HTMLAttributes<HTMLSpanElement>, 'role'> & {
  /** xs/sm for buttons and text, md/lg for compact panels. */
  size?: SpinnerSize
  /** inverse: white arc for filled (sea or eco) surfaces. */
  tone?: SpinnerTone
  /**
   * Accessible name, announced through role="status". Pass null when visible text
   * next to the spinner already says what is loading: the spinner is then hidden
   * from assistive technology.
   */
  label?: string | null
}

/** Box size and stroke width per size, as in the Figma component (stroke is not proportional). */
const geometry: Record<SpinnerSize, { box: number; stroke: number }> = {
  xs: { box: 16, stroke: 2 },
  sm: { box: 24, stroke: 2.5 },
  md: { box: 32, stroke: 3 },
  lg: { box: 48, stroke: 4 },
}

export function Spinner({
  size = 'xs',
  tone = 'sea',
  label = 'Loading',
  className,
  ...props
}: SpinnerProps) {
  const { box, stroke } = geometry[size]
  const c = box / 2
  const r = c - stroke / 2
  const decorative = label === null

  const classes = ['spinner', `spinner--${tone}`, className].filter(Boolean).join(' ')

  return (
    <span
      className={classes}
      role={decorative ? undefined : 'status'}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative || undefined}
      {...props}
    >
      <svg width={box} height={box} viewBox={`0 0 ${box} ${box}`} fill="none" aria-hidden="true">
        <circle className="spinner__track" cx={c} cy={c} r={r} strokeWidth={stroke} />
        {/* Quarter arc, 12 o'clock to 3 o'clock, rotated by CSS. */}
        <path
          className="spinner__arc"
          d={`M${c} ${c - r}A${r} ${r} 0 0 1 ${c + r} ${c}`}
          strokeWidth={stroke}
          strokeLinecap="round"
        />
      </svg>
    </span>
  )
}
