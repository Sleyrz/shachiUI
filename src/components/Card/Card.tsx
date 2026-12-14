import { useId, useState, type HTMLAttributes, type ReactNode } from 'react'
import { Badge } from '../Badge/Badge'
import { FavoriteButton } from '../FavoriteButton/FavoriteButton'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/icons'
import './Card.css'

export type CardProps = Omit<HTMLAttributes<HTMLElement>, 'title'> & {
  title: ReactNode
  /** Secondary line under the title, e.g. "3 routes · today". */
  subtitle?: ReactNode
  /** Icon in the tile before the title. */
  icon?: IconName | ReactNode
  /** Short label shown as a badge in the header, e.g. "New". */
  label?: ReactNode
  /** Body content. Plain text gets the secondary text style. */
  children?: ReactNode
  /** Actions at the bottom, e.g. two buttons (secondary left, main right). */
  footer?: ReactNode
  /** Heading level of the title. */
  headingLevel?: 2 | 3 | 4 | 5 | 6

  /** Shows the heart button. Implied by `favorite`, `defaultFavorite` or `onFavoriteChange`. */
  showFavorite?: boolean
  favorite?: boolean
  defaultFavorite?: boolean
  onFavoriteChange?: (favorite: boolean) => void
  favoriteLabel?: string

  /** The header becomes a button (with aria-expanded) that shows and hides the body. */
  collapsible?: boolean
  /** Whether the body is shown (controlled). Only used with `collapsible`. */
  expanded?: boolean
  /** Whether the body is shown on first render (uncontrolled). */
  defaultExpanded?: boolean
  onExpandedChange?: (expanded: boolean) => void
}

export function Card({
  title,
  subtitle,
  icon,
  label,
  children,
  footer,
  headingLevel = 3,
  showFavorite,
  favorite,
  defaultFavorite,
  onFavoriteChange,
  favoriteLabel,
  collapsible = false,
  expanded: expandedProp,
  defaultExpanded = false,
  onExpandedChange,
  className,
  ...props
}: CardProps) {
  const [innerExpanded, setInnerExpanded] = useState(defaultExpanded)
  const expanded = !collapsible || (expandedProp ?? innerExpanded)
  const contentId = useId()
  const Heading = `h${headingLevel}` as const

  const hasFavorite = showFavorite ?? (favorite !== undefined || defaultFavorite !== undefined || onFavoriteChange !== undefined)
  const hasContent = children != null || footer != null
  const iconNode = typeof icon === 'string' ? <Icon name={icon as IconName} size={16} /> : icon

  const toggle = () => {
    const next = !expanded
    if (expandedProp === undefined) setInnerExpanded(next)
    onExpandedChange?.(next)
  }

  const heading = (
    <>
      <span className="card__title">{title}</span>
      {subtitle != null && <span className="card__subtitle">{subtitle}</span>}
    </>
  )

  const classes = [
    'card',
    collapsible && 'card--collapsible',
    collapsible && (expanded ? 'card--expanded' : 'card--collapsed'),
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <article className={classes} {...props}>
      <div className="card__header">
        {iconNode != null && (
          <span className="card__icon" aria-hidden="true">
            {iconNode}
          </span>
        )}

        <Heading className="card__heading">
          {collapsible ? (
            // The button's ::before covers the whole header, so all of it is the click target.
            <button
              type="button"
              className="card__toggle"
              aria-expanded={expanded}
              aria-controls={hasContent ? contentId : undefined}
              onClick={toggle}
            >
              {heading}
            </button>
          ) : (
            heading
          )}
        </Heading>

        {label != null && <Badge className="card__label">{label}</Badge>}

        {hasFavorite && (
          <FavoriteButton
            className="card__favorite"
            favorite={favorite}
            defaultFavorite={defaultFavorite}
            onFavoriteChange={onFavoriteChange}
            label={favoriteLabel}
          />
        )}

        {collapsible && (
          <span className="card__chevron" aria-hidden="true">
            <Icon name={expanded ? 'chevron-up' : 'chevron-down'} size={16} />
          </span>
        )}
      </div>

      {hasContent && (
        <div className="card__collapse">
          <div id={contentId} className="card__content" inert={!expanded}>
            <div className="card__content-inner">
              {children != null && <div className="card__body">{children}</div>}
              {footer != null && <div className="card__footer">{footer}</div>}
            </div>
          </div>
        </div>
      )}
    </article>
  )
}
