/* SPDX-License-Identifier: GPL-3.0-or-later */
import { TRACK_FRACTION, type TrackZone } from '@loconet-web-gateway/api'

import replaceAt from '../../../../utils/replaceAt'

/** The shortest a zone may be nudged to, in fractions of the loop. */
export const SHORTEST_ZONE = 0.01

const wrap = (fraction: number) => ((fraction % 1) + 1) % 1

/**
 * The learned zones with one zone's start moved along the loop, kept between the zone before's start and the next
 * zone's start so every zone keeps some track; dragged past either, it stops at the nearer.
 * @param zones Where each zone starts, in order round the loop.
 * @param index The zone whose start moves.
 * @param fraction Where it was dragged to, as a fraction of the way round.
 */
export default function nudgeStart(
  zones: readonly TrackZone[],
  index: number,
  fraction: number
): TrackZone[] {
  const count = zones.length
  if (count < 2) return [...zones]
  const at = (zone: number) =>
    zones[(zone + count) % count].start / TRACK_FRACTION
  const low = at(index - 1)
  const room = wrap(at(index + 1) - low)
  const ahead = wrap(fraction - low)
  const nearerEnd = ahead - room < 1 - ahead ? room : 0
  const offset = Math.min(
    room - SHORTEST_ZONE,
    Math.max(SHORTEST_ZONE, ahead > room ? nearerEnd : ahead)
  )
  const start = Math.round(wrap(low + offset) * TRACK_FRACTION) % TRACK_FRACTION
  return replaceAt(zones, index, { ...zones[index], start })
}
