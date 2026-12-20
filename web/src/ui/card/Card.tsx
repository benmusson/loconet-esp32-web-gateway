import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../core/utils'
import styles from './styles.module.css'

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  size?: 'default' | 'sm'
  title?: ReactNode
  description?: ReactNode
  /** Shown at the top right of the header. */
  action?: ReactNode
  footer?: ReactNode
  /** De-emphasise, e.g. a throttle that lost its loco. */
  muted?: boolean
}

export function Card({
  size = 'default',
  title,
  description,
  action,
  footer,
  muted,
  className,
  children,
  ...rest
}: CardProps) {
  return (
    <section className={cn(styles.card, className)} data-size={size} data-muted={muted || undefined} {...rest}>
      {(title || description || action) && (
        <div className={styles.header} data-action={action ? '' : undefined}>
          {title && <div className={styles.title}>{title}</div>}
          {description && <div className={styles.description}>{description}</div>}
          {action && <div className={styles.action}>{action}</div>}
        </div>
      )}
      {children && <div className={styles.content}>{children}</div>}
      {footer && <div className={styles.footer}>{footer}</div>}
    </section>
  )
}
