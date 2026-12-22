/* SPDX-License-Identifier: GPL-3.0-or-later */
import {
  TRACK_FRACTION,
  type TrackZone,
  type TrainZone,
  type TrainZoneStats,
} from '@loconet-web-gateway/api'

import zoneStarts from '../zoneStarts'

const TIMED_SHARE = 0.25
const STEP = TRACK_FRACTION / 400

const wrap = (fraction: number) => ((fraction % 1) + 1) % 1

/**
 * The learned zones nudged a little towards how long the train has taken to cross each one at regular speed, once it
 * has timed every zone: a quarter of each zone's length follows the times, the rest stays as learned, and the first
 * zone keeps its start. Starts move in small steps so the map does not shift with every crossing. Unchanged until then,
 * or when the zones are not the ones learned.
 * @param learned Where each zone starts, as learned.
 * @param zones The zones in order.
 * @param stats What the gateway has timed of each zone.
 */
export default function refinedStarts(
  learned: readonly TrackZone[],
  zones: readonly TrainZone[],
  stats: readonly TrainZoneStats[]
): TrackZone[] {
  const starts = zones.map(
    ({ sensor }) => learned.find((zone) => zone.sensor === sensor)?.start
  )
  const times = zones.map((_, index) => stats[index]?.average_ms ?? null)
  if (
    zones.length < 2 ||
    starts.some((start) => start === undefined) ||
    times.some((time) => time === null || time <= 0)
  ) {
    return [...learned]
  }
  const fractions = (starts as number[]).map((start) => start / TRACK_FRACTION)
  const total = (times as number[]).reduce((sum, time) => sum + time, 0)
  const lengths = fractions.map((start, index) => {
    const length = wrap(fractions[(index + 1) % fractions.length] - start) || 1
    const timed = (times[index] as number) / total
    return length * (1 - TIMED_SHARE) + timed * TIMED_SHARE
  })
  return zoneStarts(
    zones.map(({ sensor }) => sensor),
    lengths,
    fractions[0]
  ).map((zone) => ({
    ...zone,
    start: (Math.round(zone.start / STEP) * STEP) % TRACK_FRACTION,
  }))
}
