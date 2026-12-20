import type { ReactNode } from 'react'
import { cn } from '../core/utils'
import styles from './styles.module.css'

export interface BadgeProps {
  variant?: 'default' | 'secondary' | 'outline' | 'destructive' | 'warning' | 'success' | 'info'
  /** Show a status dot before the text. */
  dot?: boolean
  className?: string
  children: ReactNode
}

export function Badge({ variant = 'secondary', dot, className, children }: BadgeProps) {
  return <span className={cn(styles.badge, styles[variant], dot && styles.dot, className)}>{children}</span>
}
