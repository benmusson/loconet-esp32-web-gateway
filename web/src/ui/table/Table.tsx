import type { CSSProperties, ReactNode } from 'react'
import { cn } from '../core/utils'
import styles from './styles.module.css'

/** Plain table with shadcn styling. Use <th>/<td data-align="right"> for numbers, data-wrap to wrap text. */
export function Table({
  head,
  children,
  mono,
  compact,
  maxHeight,
}: {
  head: ReactNode
  children: ReactNode
  mono?: boolean
  compact?: boolean
  maxHeight?: CSSProperties['maxHeight']
}) {
  return (
    <div className={styles.container} style={{ maxHeight }}>
      <table className={cn(styles.table, mono && styles.mono, compact && styles.compact)}>
        <thead>
          <tr>{head}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}
