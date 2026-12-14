import { useState, type HTMLAttributes, type MouseEvent, type ReactNode } from 'react'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/icons'
import './Breadcrumb.css'

export type BreadcrumbItem = {
  label: string
  href?: string
  icon?: IconName | ReactNode
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void
}

export type BreadcrumbLayout = 'auto' | 'full' | 'collapsed' | 'mobile'

export type BreadcrumbProps = Omit<HTMLAttributes<HTMLElement>, 'children'> & {
  /** Path from the root to the current page. The last item is the current page. */
  items: BreadcrumbItem[]
  /**
   * `auto`: full up to `maxItems` levels, collapsed above that, and the mobile
   * back link below 480 px. The other values force one layout.
   */
  layout?: BreadcrumbLayout
  /** Most levels shown before the middle collapses into "…". */
  maxItems?: number
  /** Levels kept at the end when collapsed (the first level is always kept). */
  itemsAfterCollapse?: number
  /** Accessible name of the navigation landmark. */
  label?: string
  /** Accessible name of the "…" button; gets the hidden count. */
  expandLabel?: (hidden: number) => string
}

type CrumbProps = {
  item: BreadcrumbItem
  current?: boolean
}

function Crumb({ item, current = false }: CrumbProps) {
  const icon = typeof item.icon === 'string' ? <Icon name={item.icon as IconName} size={12} /> : item.icon
  const content = (
    <>
      {icon && (
        <span className="crumb__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="crumb__label">{item.label}</span>
    </>
  )

  if (current) {
    return (
      <span className="crumb crumb--current" aria-current="page">
        {content}
      </span>
    )
  }

  return (
    <a className="crumb" href={item.href} onClick={item.onClick}>
      {content}
    </a>
  )
}

function Separator() {
  return (
    <span className="breadcrumb__separator" aria-hidden="true">
      <Icon name="chevron-right" size={12} />
    </span>
  )
}

export function Breadcrumb({
  items,
  layout = 'auto',
  maxItems = 4,
  itemsAfterCollapse = 2,
  label = 'Breadcrumb',
  expandLabel = (hidden) => `Show ${hidden} more ${hidden === 1 ? 'level' : 'levels'}`,
  className,
  ...props
}: BreadcrumbProps) {
  const [expanded, setExpanded] = useState(false)

  const tooLong = items.length > maxItems && items.length > itemsAfterCollapse + 1
  const collapse =
    !expanded && (layout === 'collapsed' ? items.length > itemsAfterCollapse + 1 : layout !== 'full' && tooLong)
  const hidden = collapse ? items.length - 1 - itemsAfterCollapse : 0
  const parent = items.length > 1 ? items[items.length - 2] : undefined

  const classes = ['breadcrumb', `breadcrumb--${layout}`, className].filter(Boolean).join(' ')

  const renderItem = (item: BreadcrumbItem, index: number) => (
    <li key={`${index}-${item.label}`} className="breadcrumb__item">
      {index > 0 && <Separator />}
      <Crumb item={item} current={index === items.length - 1} />
    </li>
  )

  return (
    <nav aria-label={label} className={classes} {...props}>
      <ol className="breadcrumb__list">
        {collapse ? (
          <>
            {renderItem(items[0], 0)}
            <li className="breadcrumb__item">
              <Separator />
              <button
                type="button"
                className="crumb crumb--ellipsis"
                aria-label={expandLabel(hidden)}
                onClick={() => setExpanded(true)}
              >
                …
              </button>
            </li>
            {items.slice(items.length - itemsAfterCollapse).map((item, i) =>
              renderItem(item, items.length - itemsAfterCollapse + i),
            )}
          </>
        ) : (
          items.map(renderItem)
        )}
      </ol>

      {parent && (
        <div className="breadcrumb__mobile">
          <span className="breadcrumb__separator" aria-hidden="true">
            <Icon name="chevron-left" size={12} />
          </span>
          <Crumb item={parent} />
        </div>
      )}
    </nav>
  )
}
