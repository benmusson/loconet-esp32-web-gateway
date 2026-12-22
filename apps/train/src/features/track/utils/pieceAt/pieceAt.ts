/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackGeometry } from '../../../village/utils/trackPoint'
import type { MapPoint } from '../../../village/utils/villagePlan'
import nearestFraction from '../nearestFraction'

/**
 * The piece of the loop under a spot, or null when the spot is further from the track than a finger's reach.
 * @param geometry The loop's shape, with where each piece begins.
 * @param spot The spot, in map units.
 * @param reach How far from the track counts, in map units.
 */
export default function pieceAt(
  geometry: TrackGeometry,
  spot: MapPoint,
  reach: number
): number | null {
  const near = nearestFraction(geometry, spot)
  if (near.distance > reach) return null
  const index = geometry.marks.findLastIndex((mark) => mark <= near.fraction)
  return Math.max(0, index)
}
