import type { SVGProps } from 'react'
import { icons, type IconName } from './icons'

export type IconSize = 'small' | 'medium' | 'large'

const sizeToPx: Record<IconSize, number> = {
  small: 12,
  medium: 16,
  large: 24,
}

export type IconProps = Omit<SVGProps<SVGSVGElement>, 'name'> & {
  name: IconName
  /** small = 12px, medium = 16px, large = 24px. A number sets the size in px. */
  size?: IconSize | number
  /** Accessible label. Without it the icon is decorative (aria-hidden). */
  title?: string
}

export function Icon({ name, size = 'large', title, ...props }: IconProps) {
  const px = typeof size === 'number' ? size : sizeToPx[size]

  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      xmlns="http://www.w3.org/2000/svg"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      focusable="false"
      {...props}
    >
      {title && <title>{title}</title>}
      {icons[name]}
    </svg>
  )
}
