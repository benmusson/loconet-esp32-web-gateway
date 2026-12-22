/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Icon, type IconName } from '@loconet-web-gateway/ui'
import { Link } from 'react-router'
import './entryCard.css'

export interface EntryCardProps {
  to: string
  icon: IconName
  title: string
  detail?: string
  className?: string
}

/**
 * A card that opens a page from home: a gold round icon, a title with a line on what is inside, and a chevron.
 */
export default function EntryCard({
  to,
  icon,
  title,
  detail,
  className,
}: EntryCardProps) {
  return (
    <Link
      className={className ? `entry-card ${className}` : 'entry-card'}
      to={to}
      data-compact={detail === undefined || undefined}
    >
      <span className="entry-card-icon" aria-hidden>
        <Icon name={icon} size={24} />
      </span>
      <span className="entry-card-text">
        <span className="entry-card-title">{title}</span>
        {detail !== undefined && (
          <span className="entry-card-detail">{detail}</span>
        )}
      </span>
      <Icon name="chevronRight" size={20} />
    </Link>
  )
}
