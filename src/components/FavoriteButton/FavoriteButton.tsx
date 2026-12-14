import { useState } from 'react'
import { CircleButton, type CircleButtonProps } from '../CircleButton/CircleButton'
import { Icon } from '../Icon/Icon'
import './FavoriteButton.css'

export type FavoriteButtonProps = Omit<
  CircleButtonProps,
  'aria-label' | 'icon' | 'selected' | 'variant' | 'color' | 'size' | 'onChange'
> & {
  /** Whether the item is a favourite (controlled). */
  favorite?: boolean
  /** Whether the item is a favourite on first render (uncontrolled). */
  defaultFavorite?: boolean
  onFavoriteChange?: (favorite: boolean) => void
  /** Accessible name. It stays the same in both states; `aria-pressed` tells them apart. */
  label?: string
}

/** Heart toggle for cards and list items. */
export function FavoriteButton({
  favorite,
  defaultFavorite = false,
  onFavoriteChange,
  label = 'Add to favorites',
  className,
  onClick,
  ...props
}: FavoriteButtonProps) {
  const [innerFavorite, setInnerFavorite] = useState(defaultFavorite)
  const isFavorite = favorite ?? innerFavorite

  return (
    <CircleButton
      {...props}
      variant="ghost"
      color="primary"
      size="small"
      aria-label={label}
      selected={isFavorite}
      className={['favorite-button', className].filter(Boolean).join(' ')}
      icon={<Icon name="favorite" size={16} fill={isFavorite ? 'currentColor' : 'none'} />}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented) return
        if (favorite === undefined) setInnerFavorite(!isFavorite)
        onFavoriteChange?.(!isFavorite)
      }}
    />
  )
}
