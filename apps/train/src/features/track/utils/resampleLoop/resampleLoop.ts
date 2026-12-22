/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { MapPoint } from '../../../village/utils/villagePlan'

/**
 * How far round a closed line each of its points lies, from the first, ending with the whole length back to it.
 * @param points The line's points, in order.
 */
export function lengthsRound(points: readonly MapPoint[]): number[] {
  const lengths = [0]
  points.forEach((point, index) => {
    const next = points[(index + 1) % points.length]
    lengths.push(
      lengths[index] + Math.hypot(next.x - point.x, next.y - point.y)
    )
  })
  return lengths
}

function smoothed(points: readonly MapPoint[], reach: number): MapPoint[] {
  const count = points.length
  const width = reach * 2 + 1
  return points.map((_, index) => {
    let x = 0
    let y = 0
    for (let step = -reach; step <= reach; step++) {
      const point = points[(index + step + count) % count]
      x += point.x
      y += point.y
    }
    return { x: x / width, y: y / width }
  })
}

/**
 * A closed line as evenly spaced points round it, smoothed by averaging each with its neighbours.
 * @param points The line's points, in order.
 * @param count How many points to return.
 * @param reach How many neighbours either side each point is averaged with; 0 leaves it unsmoothed.
 */
export default function resampleLoop(
  points: readonly MapPoint[],
  count: number,
  reach = 0
): MapPoint[] {
  const lengths = lengthsRound(points)
  const total = lengths[points.length]
  let segment = 0
  const even = Array.from({ length: count }, (_, index) => {
    const distance = (index / count) * total
    while (lengths[segment + 1] < distance) segment++
    const a = points[segment]
    const b = points[(segment + 1) % points.length]
    const span = lengths[segment + 1] - lengths[segment] || 1
    const share = (distance - lengths[segment]) / span
    return { x: a.x + (b.x - a.x) * share, y: a.y + (b.y - a.y) * share }
  })
  return reach > 0 ? smoothed(even, reach) : even
}
