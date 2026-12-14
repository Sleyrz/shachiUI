import type { HTMLAttributes, ReactNode } from 'react'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/icons'
import './EmptyState.css'

export type EmptyStateTone = 'sea' | 'success' | 'warning' | 'danger'

export type EmptyStateProps = Omit<HTMLAttributes<HTMLElement>, 'title'> & {
  title: ReactNode
  /** One or two sentences on why it is empty and what to do next. */
  description?: ReactNode
  /** Icon in the tile above the title. */
  icon?: IconName | ReactNode
  /** Colour of the icon tile, e.g. `success` for "All clear". */
  tone?: EmptyStateTone
  /** Small print under the description, e.g. an error code. */
  meta?: ReactNode
  /**
   * Buttons at the bottom: main action first, then an optional secondary one.
   * Use medium buttons; below 400px of width they stack and grow to 48px.
   */
  actions?: ReactNode
  /** Heading level of the title. */
  headingLevel?: 2 | 3 | 4 | 5 | 6
}

export function EmptyState({
  title,
  description,
  icon = 'list-details',
  tone = 'sea',
  meta,
  actions,
  headingLevel = 2,
  className,
  ...props
}: EmptyStateProps) {
  const Heading = `h${headingLevel}` as const
  const iconNode = typeof icon === 'string' ? <Icon name={icon as IconName} size={24} /> : icon

  return (
    <section className={['empty-state', className].filter(Boolean).join(' ')} {...props}>
      <div className={`empty-state__panel empty-state__panel--${tone}`}>
        <div className="empty-state__header">
          {iconNode != null && (
            <span className="empty-state__icon" aria-hidden="true">
              {iconNode}
            </span>
          )}

          <div className="empty-state__text">
            <Heading className="empty-state__title">{title}</Heading>
            {description != null && <p className="empty-state__description">{description}</p>}
            {meta != null && <p className="empty-state__meta">{meta}</p>}
          </div>
        </div>

        {actions != null && <div className="empty-state__actions">{actions}</div>}
      </div>
    </section>
  )
}
