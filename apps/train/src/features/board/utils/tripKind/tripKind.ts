/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainTrip } from '@loconet-web-gateway/api'

import routeLength from '../routeLength'

function lapsWords(laps: number): string {
  return `${laps === 1 ? '1 lap' : `${laps} laps`} of the village first`
}

/**
 * What is special about a trip, in short words: `in reverse`, `the long way round` when it
 * passes more than half the zones, and any extra laps, such as `1 lap of the village first`.
 * @param trip The trip.
 * @param zoneCount How many zones the loop has.
 */
export function tripExtras(trip: TrainTrip, zoneCount: number): string[] {
  const longWay =
    trip.from !== null &&
    routeLength(trip.from, trip.to, trip.direction, zoneCount) > zoneCount / 2
  return [
    trip.direction === 'reverse' && 'in reverse',
    longWay && 'the long way round',
    trip.laps > 0 && lapsWords(trip.laps),
  ].filter((words): words is string => typeof words === 'string')
}

/**
 * The kind of trip for a departure board, such as `Express, in reverse` or `Regular`.
 * @param trip The trip.
 * @param zoneCount How many zones the loop has.
 */
export default function tripKind(trip: TrainTrip, zoneCount: number): string {
  const pace = trip.pace === 'regular' ? null : trip.pace
  const words = [pace, ...tripExtras(trip, zoneCount)].filter(Boolean)
  const text = words.length > 0 ? words.join(', ') : 'regular'
  return text[0].toUpperCase() + text.slice(1)
}
