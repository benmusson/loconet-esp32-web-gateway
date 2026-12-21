/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig, TrainTrip } from '@loconet-web-gateway/api'
import { formatLocalTime, zoneName } from '@loconet-web-gateway/common'

import tripClock from '../tripClock'
import { tripExtras } from '../tripKind'

const LEAD: Record<TrainTrip['pace'], string> = {
  leisurely: 'leisurely to',
  regular: 'on to',
  express: 'express to',
}

/**
 * The trip under way in a line, such as
 * `Now: leisurely to Westbury, the long way round · arrives about 6:42 pm`.
 * @param trip The trip under way.
 * @param config The train configuration, for names and the number of zones.
 * @param receivedAt When this browser received the train status, or null.
 * @param locale A BCP 47 locale for the time; the browser's when left out.
 */
export default function nowLine(
  trip: TrainTrip,
  config: TrainConfig,
  receivedAt: number | null,
  locale?: string
): string {
  const extras = tripExtras(trip, config.zones.length)
  const route = [
    `${LEAD[trip.pace]} ${zoneName(config.zones, trip.to)}`,
    ...extras,
  ]
  const arrives = tripClock(trip.arrives_in_ms, receivedAt)
  const when = arrives
    ? ` · arrives about ${formatLocalTime(arrives, locale)}`
    : ''
  return `Now: ${route.join(', ')}${when}`
}
