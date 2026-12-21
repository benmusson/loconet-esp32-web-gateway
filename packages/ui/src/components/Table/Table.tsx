/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { CSSProperties, ReactNode } from 'react'

import classNames from '../../utils/classNames'
import './table.css'

export interface TableProps {
  head: ReactNode
  children: ReactNode
  compact?: boolean
  maxHeight?: CSSProperties['maxHeight']
  className?: string
  'aria-label'?: string
}

/**
 * A scrolling table with a sticky header. Mark number cells with `data-align="end"` and cells
 * whose text may wrap with `data-wrap`.
 */
export default function Table({
  head,
  children,
  compact,
  maxHeight,
  className,
  ...aria
}: TableProps) {
  return (
    <div
      className={classNames('ui-table', className)}
      data-compact={compact || undefined}
      style={{ maxHeight }}
    >
      <table {...aria}>
        <thead>
          <tr>{head}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}
