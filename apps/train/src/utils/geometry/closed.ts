/* SPDX-License-Identifier: GPL-3.0-or-later */
import { distance, lerp, type MapPoint } from './point'

/**
 * How far round a closed line each of its points lies, from the first, ending with the whole length back to it.
 * @param points The line's points, in order.
 */
export function closedLengths(points: readonly MapPoint[]): number[] {
  const lengths = [0]
  points.forEach((point, index) => {
    const next = points[(index + 1) % points.length]
    lengths.push(lengths[index] + distance(point, next))
  })
  return lengths
}

/**
 * A closed line as evenly spaced points round it, starting at its first point.
 * @param points The line's points, in order.
 * @param count How many points to return.
 */
export function resampleClosed(
  points: readonly MapPoint[],
  count: number
): MapPoint[] {
  const lengths = closedLengths(points)
  const total = lengths[points.length]
  let segment = 0
  return Array.from({ length: count }, (_, index) => {
    const along = (index / count) * total
    while (lengths[segment + 1] < along) segment++
    const span = lengths[segment + 1] - lengths[segment] || 1
    return lerp(
      points[segment],
      points[(segment + 1) % points.length],
      (along - lengths[segment]) / span
    )
  })
}
