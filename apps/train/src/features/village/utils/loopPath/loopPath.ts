/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackGeometry } from '../trackPoint'

const EVERY = 3

/**
 * The SVG path of the whole loop, closed.
 * @param geometry The track's shape.
 */
export default function loopPath(geometry: TrackGeometry): string {
  const points = geometry.points.filter((_, index) => index % EVERY === 0)
  return `${points
    .map(
      (point, index) =>
        `${index === 0 ? 'M' : 'L'}${point.x.toFixed(1)} ${point.y.toFixed(1)}`
    )
    .join(' ')}Z`
}
