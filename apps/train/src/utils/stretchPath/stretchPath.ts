/* SPDX-License-Identifier: GPL-3.0-or-later */
import trackPoint, { type TrackGeometry } from '../trackPoint'

const STEPS = 24

/**
 * The SVG path along the track between two points of the loop.
 * @param from Where it starts, as a fraction of the loop.
 * @param to Where it ends, as a fraction of the loop, after `from`.
 * @param geometry The track's shape.
 */
export default function stretchPath(
  from: number,
  to: number,
  geometry: TrackGeometry
): string {
  return Array.from({ length: STEPS + 1 }, (_, step) =>
    trackPoint(from + ((to - from) * step) / STEPS, geometry)
  )
    .map(
      (point, index) =>
        `${index === 0 ? 'M' : 'L'}${point.x.toFixed(1)} ${point.y.toFixed(1)}`
    )
    .join(' ')
}
