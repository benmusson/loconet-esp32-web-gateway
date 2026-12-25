/* SPDX-License-Identifier: GPL-3.0-or-later */
import { TRACK_FRACTION, type TrackZone } from '@loconet-web-gateway/api'

/**
 * Where each zone starts along the loop, laid one after another from a start in proportion to their lengths.
 * @param sensors The zones' sensors, in the order the train passes them.
 * @param lengths Each zone's share of the loop, adding up to 1.
 * @param start Where the first zone starts, as a fraction of the way round.
 */
export default function zoneStarts(
  sensors: readonly number[],
  lengths: readonly number[],
  start: number
): TrackZone[] {
  let along = start
  return sensors.map((sensor, index) => {
    const fraction = ((along % 1) + 1) % 1
    along += lengths[index]
    return {
      sensor,
      start: Math.round(fraction * TRACK_FRACTION) % TRACK_FRACTION,
    }
  })
}
