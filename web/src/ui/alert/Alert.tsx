import type { ReactNode } from 'react'
import { cn } from '../core/utils'
import { Icon } from '../icons'
import styles from './styles.module.css'

export function Alert({
  variant = 'default',
  title,
  children,
  action,
}: {
  variant?: 'default' | 'destructive' | 'warning'
  title: ReactNode
  children?: ReactNode
  action?: ReactNode
}) {
  return (
    <div
      className={cn(styles.alert, styles[variant])}
      role={variant === 'default' ? 'status' : 'alert'}
      data-action={action ? '' : undefined}
    >
      <Icon name="circleAlert" className={styles.icon} />
      <div className={styles.title}>{title}</div>
      {children && <div className={styles.description}>{children}</div>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  )
}
