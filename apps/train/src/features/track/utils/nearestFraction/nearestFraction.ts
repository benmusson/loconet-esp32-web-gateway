/* SPDX-License-Identifier: GPL-3.0-or-later */
import { distance, type MapPoint } from '../../../../utils/geometry'
import type { TrackGeometry } from '../../../village/utils/trackPoint'

/** The nearest place on the loop to a spot. */
export interface NearestOnLoop {
  fraction: number
  distance: number
}

/**
 * The place on the loop nearest a spot, as a fraction of the way round, and how far the spot is from it.
 * @param geometry The track's shape.
 * @param spot The spot, in map units.
 */
export default function nearestFraction(
  geometry: TrackGeometry,
  spot: MapPoint
): NearestOnLoop {
  let best = 0
  let nearest = Number.POSITIVE_INFINITY
  geometry.points.forEach((point, index) => {
    const away = distance(spot, point)
    if (away < nearest) {
      nearest = away
      best = index
    }
  })
  return { fraction: best / geometry.points.length, distance: nearest }
}
