/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ReactNode } from 'react'

import '../Section/section.css'

export interface SectionHeaderProps {
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
}

/**
 * The title, line of description and actions at the top of a `Section`, for a page part that
 * lays out its own body.
 */
export default function SectionHeader({
  title,
  description,
  actions,
}: SectionHeaderProps) {
  return (
    <header className="ui-section-header">
      <div>
        <h2 className="ui-section-title">{title}</h2>
        {description && <p className="ui-section-description">{description}</p>}
      </div>
      {actions && <div className="ui-section-actions">{actions}</div>}
    </header>
  )
}
