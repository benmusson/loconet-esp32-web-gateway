/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig, TrainTrip } from '@loconet-web-gateway/api'
import { formatLocalTime, zoneName } from '@loconet-web-gateway/common'

import { type BoardClock, default as boardClock } from '../boardClock'
import tripClock from '../tripClock'
import tripKind from '../tripKind'

export interface BoardRow {
  key: string
  departs: BoardClock | null
  to: string
  kind: string
  arrives: string | null
}

/**
 * The departures as rows of a departure board: when each leaves by the clock, where to, what
 * kind of trip it is, and about when it arrives. Times are null where the gateway has no
 * estimate yet.
 * @param trips The departures, soonest first.
 * @param config The train configuration, for names and the number of zones.
 * @param receivedAt When this browser received the train status, or null.
 * @param locale A BCP 47 locale for times; the browser's when left out.
 */
export default function boardRows(
  trips: readonly TrainTrip[],
  config: TrainConfig,
  receivedAt: number | null,
  locale?: string
): BoardRow[] {
  return trips.map((trip, index) => {
    const departs = tripClock(trip.departs_in_ms, receivedAt)
    const arrives = tripClock(trip.arrives_in_ms, receivedAt)
    return {
      key: `${index}-${trip.from}-${trip.to}`,
      departs: departs && boardClock(departs, locale),
      to: zoneName(config.zones, trip.to),
      kind: tripKind(trip, config.zones.length),
      arrives: arrives && `about ${formatLocalTime(arrives, locale)}`,
    }
  })
}
