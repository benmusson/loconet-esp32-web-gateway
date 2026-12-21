/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { HTMLAttributes, ReactNode } from 'react'

import classNames from '../../utils/classNames'
import './card.css'

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  title?: ReactNode
  description?: ReactNode
  actions?: ReactNode
  footer?: ReactNode
  muted?: boolean
}

/**
 * A bordered panel with an optional header (title, description, actions) and footer.
 */
export default function Card({
  title,
  description,
  actions,
  footer,
  muted,
  className,
  children,
  ...rest
}: CardProps) {
  const hasHeader = Boolean(title || description || actions)
  return (
    <section
      className={classNames('ui-card', className)}
      data-muted={muted || undefined}
      {...rest}
    >
      {hasHeader && (
        <header className="ui-card-header">
          <div className="ui-card-heading">
            {title && <h3 className="ui-card-title">{title}</h3>}
            {description && (
              <p className="ui-card-description">{description}</p>
            )}
          </div>
          {actions && <div className="ui-card-actions">{actions}</div>}
        </header>
      )}
      {children !== undefined && (
        <div className="ui-card-content">{children}</div>
      )}
      {footer && <footer className="ui-card-footer">{footer}</footer>}
    </section>
  )
}
