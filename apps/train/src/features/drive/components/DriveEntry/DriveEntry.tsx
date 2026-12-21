/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Icon } from '@loconet-web-gateway/ui'
import { Link } from 'react-router'
import './driveEntry.css'

export interface DriveEntryProps {
  compact?: boolean
}

/**
 * The way into driving the train yourself, from home: a lever-and-train card saying what is
 * inside, or just its name when `compact`.
 */
export default function DriveEntry({ compact = false }: DriveEntryProps) {
  return (
    <Link
      className="drive-entry"
      to="/drive"
      data-compact={compact || undefined}
    >
      <span className="drive-entry-icon" aria-hidden>
        <Icon name="train" size={24} />
      </span>
      <span className="drive-entry-text">
        <span className="drive-entry-title">Drive the train</span>
        {!compact && (
          <span className="drive-entry-detail">
            The throttle, the lights and the map
          </span>
        )}
      </span>
      <Icon name="chevronRight" size={20} />
    </Link>
  )
}
