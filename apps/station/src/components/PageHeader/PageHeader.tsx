/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ReactNode } from 'react'

import './pageHeader.css'

export interface PageHeaderProps {
  title: string
  description?: ReactNode
  actions?: ReactNode
}

/**
 * The title of a page, a line about it and its actions.
 */
export default function PageHeader({
  title,
  description,
  actions,
}: PageHeaderProps) {
  return (
    <header className="page-header">
      <div>
        <h1 className="page-header-title christmas-gold">{title}</h1>
        {description && <p className="page-header-text">{description}</p>}
      </div>
      {actions && <div className="page-header-actions">{actions}</div>}
    </header>
  )
}
