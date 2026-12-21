/* SPDX-License-Identifier: GPL-3.0-or-later */
import './placeBadge.css'

export interface PlaceBadgeProps {
  number: number
  station?: boolean
}

/**
 * A place's number in a small rounded tile, lit gold for a station.
 */
export default function PlaceBadge({ number, station }: PlaceBadgeProps) {
  return (
    <span
      className="place-badge"
      data-station={station || undefined}
      aria-hidden
    >
      {number}
    </span>
  )
}
