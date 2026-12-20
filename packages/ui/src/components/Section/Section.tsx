import type { ReactNode } from 'react'

import './section.css'

export interface SectionProps {
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  children: ReactNode
}

/**
 * A titled part of a page, with actions at the top right.
 */
export default function Section({
  title,
  description,
  actions,
  children,
}: SectionProps) {
  return (
    <section className="ui-section">
      <header className="ui-section-header">
        <div>
          <h2 className="ui-section-title">{title}</h2>
          {description && (
            <p className="ui-section-description">{description}</p>
          )}
        </div>
        {actions && <div className="ui-section-actions">{actions}</div>}
      </header>
      {children}
    </section>
  )
}
