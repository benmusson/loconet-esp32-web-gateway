/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ReactNode } from 'react'

import classNames from '../../utils/classNames'
import './badge.css'

export type Tone =
  'neutral' | 'outline' | 'success' | 'warning' | 'danger' | 'info'

export interface BadgeProps {
  tone?: Tone
  dot?: boolean
  className?: string
  children: ReactNode
}

/**
 * A short status label. `dot` adds a coloured dot before the text.
 */
export default function Badge({
  tone = 'neutral',
  dot,
  className,
  children,
}: BadgeProps) {
  return (
    <span
      className={classNames('ui-badge', className)}
      data-tone={tone}
      data-dot={dot || undefined}
    >
      {children}
    </span>
  )
}
