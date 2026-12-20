import type { ReactNode } from 'react'
import { cn } from '../core/utils'
import styles from './styles.module.css'

/** Tab bar of links (hash routes), styled as shadcn tabs. */
export function TabLinks<T extends string>({
  items,
  current,
  block,
  'aria-label': ariaLabel,
}: {
  items: { id: T; label: ReactNode; href: string }[]
  current: T
  block?: boolean
  'aria-label'?: string
}) {
  return (
    <nav className={cn(styles.list, block && styles.block)} aria-label={ariaLabel}>
      {items.map((item) => (
        <a
          key={item.id}
          href={item.href}
          className={styles.trigger}
          aria-current={item.id === current ? 'page' : undefined}
        >
          {item.label}
        </a>
      ))}
    </nav>
  )
}
