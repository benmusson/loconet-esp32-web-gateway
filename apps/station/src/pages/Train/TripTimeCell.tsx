/* SPDX-License-Identifier: GPL-3.0-or-later */
import { formatDuration, formatLocalTime } from '@loconet-web-gateway/common'

import type { TripTime } from '../../features/train/utils/tripTime'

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
      <span className="trip-clock">{formatLocalTime(new Date(time.at))}</span>
      <span className="trip-left">
        {time.left > 0 ? `in ${formatDuration(time.left)}` : 'due'}
      </span>
    </td>
  )
}
