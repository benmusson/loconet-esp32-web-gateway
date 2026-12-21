/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainTrip } from '@loconet-web-gateway/api'
import { formatDuration } from '@loconet-web-gateway/common'

import paceLabel from '../paceLabel'
import tripTime from '../tripTime'

function whenText(trip: TrainTrip, receivedAt: number, now: number): string {
  const departs = tripTime(trip.departs_in_ms, receivedAt, now)
  if (departs) return `leaves in ${formatDuration(departs.left)}`
  const arrives = tripTime(trip.arrives_in_ms, receivedAt, now)
  if (arrives) return `arrives in ${formatDuration(arrives.left)}`
  return 'arrival not timed yet'
}

function lapsText(laps: number): string {
  if (laps === 0) return ''
  return `, ${laps} extra ${laps === 1 ? 'lap' : 'laps'}`
}

/**
 * A trip in a line: its pace, when it leaves or else arrives, and any extra laps, such as
 * `Express, leaves in 30 s, 1 extra lap`.
 * @param trip The trip.
 * @param receivedAt When this browser received the train's status, in ms since the epoch.
 * @param now The current time in ms since the epoch.
 */
export default function tripText(
  trip: TrainTrip,
  receivedAt: number,
  now: number
): string {
  return `${paceLabel(trip.pace)}, ${whenText(trip, receivedAt, now)}${lapsText(trip.laps)}`
}
