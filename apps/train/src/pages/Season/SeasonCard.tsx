/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Icon, type IconName } from '@loconet-web-gateway/ui'
import type { ReactNode } from 'react'

export interface SeasonCardProps {
  icon: IconName
  title: string
  description: string
  children: ReactNode
}

/**
 * One of the season's jobs, as a card with an icon, a title and what it is for.
 */
export default function SeasonCard({
  icon,
  title,
  description,
  children,
}: SeasonCardProps) {
  return (
    <section className="season-card ui-card">
      <header className="season-card-header">
        <span className="season-card-icon" aria-hidden>
          <Icon name={icon} size={22} />
        </span>
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
      </header>
      {children}
    </section>
  )
}
