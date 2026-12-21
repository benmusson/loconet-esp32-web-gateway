/* SPDX-License-Identifier: GPL-3.0-or-later */
import { formatDuration } from '@loconet-gateway/common'

import formatLocalTime from '../../utils/formatLocalTime'
import formatTimeOfDay from '../../utils/formatTimeOfDay'
import type { TripTime } from '../../utils/tripTime'

/**
 * A departure or arrival as a local clock time with the time left, or a dash without an estimate.
 */
export default function TripTimeCell({ time }: { time: TripTime | null }) {
  if (!time) {
    return (
      <td data-align="end" className="muted">
        —
      </td>
    )
  }
  return (
    <td data-align="end">
      <span className="trip-clock">
        {formatLocalTime(formatTimeOfDay(time.at))}
      </span>
      <span className="trip-left">
        {time.left > 0 ? `in ${formatDuration(time.left)}` : 'due'}
      </span>
    </td>
  )
}
