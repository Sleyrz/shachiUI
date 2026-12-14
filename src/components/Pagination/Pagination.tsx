import type { HTMLAttributes, ReactNode } from 'react'
import { Icon } from '../Icon/Icon'
import './Pagination.css'

export type PaginationLayout = 'auto' | 'full' | 'mobile'

export type PaginationProps = Omit<HTMLAttributes<HTMLElement>, 'children' | 'onChange'> & {
  /** Current page, counted from 1. */
  page: number
  /** Number of pages. */
  pageCount: number
  /** Called with the page to go to. */
  onPageChange?: (page: number) => void
  /**
   * `auto`: numbered pages, and the mobile layout below 480 px.
   * The other values force one layout.
   */
  layout?: PaginationLayout
  /** Pages shown on each side of the current page. */
  siblingCount?: number
  /** Pages always shown at the start and at the end. */
  boundaryCount?: number
  /** Text before the pages, e.g. "41–50 of 117 routes". Hidden in the mobile layout. */
  summary?: ReactNode
  /** Accessible name of the navigation landmark. */
  label?: string
  previousLabel?: string
  nextLabel?: string
  /** Accessible name of a page button. */
  pageLabel?: (page: number) => string
  /** Text between the arrows in the mobile layout. */
  mobileLabel?: (page: number, pageCount: number) => string
}

type PageEntry = number | 'gap-start' | 'gap-end'

const range = (from: number, to: number) =>
  Array.from({ length: Math.max(to - from + 1, 0) }, (_, i) => from + i)

/**
 * Pages to show, with gaps. The number of slots stays the same while the
 * current page moves, so the control does not change width.
 */
function getPageEntries(page: number, pageCount: number, siblingCount = 1, boundaryCount = 1): PageEntry[] {
  const startPages = range(1, Math.min(boundaryCount, pageCount))
  const endPages = range(Math.max(pageCount - boundaryCount + 1, boundaryCount + 1), pageCount)

  const siblingsStart = Math.max(
    Math.min(page - siblingCount, pageCount - boundaryCount - siblingCount * 2 - 1),
    boundaryCount + 2,
  )
  const siblingsEnd = Math.min(
    Math.max(page + siblingCount, boundaryCount + siblingCount * 2 + 2),
    endPages.length > 0 ? endPages[0] - 2 : pageCount - 1,
  )

  return [
    ...startPages,
    ...(siblingsStart > boundaryCount + 2
      ? (['gap-start'] as const)
      : boundaryCount + 1 < pageCount - boundaryCount
        ? [boundaryCount + 1]
        : []),
    ...range(siblingsStart, siblingsEnd),
    ...(siblingsEnd < pageCount - boundaryCount - 1
      ? (['gap-end'] as const)
      : pageCount - boundaryCount > boundaryCount
        ? [pageCount - boundaryCount]
        : []),
    ...endPages,
  ]
}

type ArrowProps = {
  direction: 'previous' | 'next'
  label: string
  disabled: boolean
  onClick: () => void
  className?: string
}

function PageArrow({ direction, label, disabled, onClick, className }: ArrowProps) {
  return (
    <button
      type="button"
      className={['page-arrow', className].filter(Boolean).join(' ')}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
    >
      <Icon name={direction === 'previous' ? 'chevron-left' : 'chevron-right'} size={12} />
    </button>
  )
}

export function Pagination({
  page: requestedPage,
  pageCount,
  onPageChange,
  layout = 'auto',
  siblingCount = 1,
  boundaryCount = 1,
  summary,
  label = 'Pagination',
  previousLabel = 'Previous page',
  nextLabel = 'Next page',
  pageLabel = (n) => `Page ${n}`,
  mobileLabel = (n, count) => `Page ${n} of ${count}`,
  className,
  ...props
}: PaginationProps) {
  const count = Math.max(1, Math.floor(pageCount))
  const page = Math.min(Math.max(1, Math.floor(requestedPage)), count)
  const goTo = (target: number) => {
    if (target >= 1 && target <= count && target !== page) onPageChange?.(target)
  }

  const isFirst = page === 1
  const isLast = page === count
  const entries = getPageEntries(page, count, siblingCount, boundaryCount)
  const classes = ['pagination', `pagination--${layout}`, className].filter(Boolean).join(' ')

  return (
    <nav aria-label={label} className={classes} {...props}>
      <div className="pagination__full">
        {summary != null && <p className="pagination__summary">{summary}</p>}
        <ul className="pagination__pages">
          <li>
            <PageArrow direction="previous" label={previousLabel} disabled={isFirst} onClick={() => goTo(page - 1)} />
          </li>
          {entries.map((entry) =>
            typeof entry === 'number' ? (
              <li key={entry}>
                <button
                  type="button"
                  className={entry === page ? 'page-item page-item--current' : 'page-item'}
                  aria-label={pageLabel(entry)}
                  aria-current={entry === page ? 'page' : undefined}
                  onClick={() => goTo(entry)}
                >
                  {entry}
                </button>
              </li>
            ) : (
              <li key={entry} aria-hidden="true">
                <span className="page-item page-item--gap">…</span>
              </li>
            ),
          )}
          <li>
            <PageArrow direction="next" label={nextLabel} disabled={isLast} onClick={() => goTo(page + 1)} />
          </li>
        </ul>
      </div>

      <div className="pagination__mobile">
        <PageArrow
          direction="previous"
          className="page-arrow--large"
          label={previousLabel}
          disabled={isFirst}
          onClick={() => goTo(page - 1)}
        />
        <p className="pagination__status" aria-live="polite">
          {mobileLabel(page, count)}
        </p>
        <PageArrow
          direction="next"
          className="page-arrow--large"
          label={nextLabel}
          disabled={isLast}
          onClick={() => goTo(page + 1)}
        />
      </div>
    </nav>
  )
}
