/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackGeometry } from '../../../village/utils/trackPoint'
import type { MapPoint } from '../../../village/utils/villagePlan'

/**
 * The points of the loop along one piece, from where it begins to where the next begins.
 * @param geometry The loop's shape, with where each piece begins.
 * @param index The piece.
 */
export default function piecePoints(
  geometry: TrackGeometry,
  index: number
): MapPoint[] {
  const { points, marks } = geometry
  const count = points.length
  const from = Math.round(marks[index] * count)
  const to = Math.round((marks[index + 1] ?? 1) * count)
  return Array.from({ length: to - from + 1 }, (_, step) => {
    const { x, y } = points[(from + step) % count]
    return { x, y }
  })
}
