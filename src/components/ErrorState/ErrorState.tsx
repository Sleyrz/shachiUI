import type { ReactNode } from 'react'
import { EmptyState, type EmptyStateProps } from '../EmptyState/EmptyState'
import type { IconName } from '../Icon/icons'

export type ErrorStateKind = 'load-failed' | 'no-access' | 'not-found'

export type ErrorStateProps = Omit<EmptyStateProps, 'meta'> & {
  /** Sets the icon and tile colour: red alert, amber lock or sea search. */
  kind?: ErrorStateKind
  /**
   * Error code and details people can quote to support,
   * e.g. "Error 503 · 15:00 · ref SH-4821".
   */
  code?: ReactNode
}

const kinds: Record<ErrorStateKind, { icon: IconName; tone: EmptyStateProps['tone'] }> = {
  'load-failed': { icon: 'alert-triangle', tone: 'danger' },
  'no-access': { icon: 'lock', tone: 'warning' },
  'not-found': { icon: 'search', tone: 'sea' },
}

/**
 * Says what went wrong, gives an error code and a way back.
 * Same panel as EmptyState; `icon` and `tone` override what `kind` sets.
 */
export function ErrorState({ kind = 'load-failed', code, icon, tone, className, ...props }: ErrorStateProps) {
  const preset = kinds[kind]
  return (
    <EmptyState
      className={['error-state', className].filter(Boolean).join(' ')}
      icon={icon ?? preset.icon}
      tone={tone ?? preset.tone}
      meta={code}
      {...props}
    />
  )
}
