/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type MapPoint, resampleClosed } from '../../../../utils/geometry'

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
  const even = resampleClosed(points, count)
  return reach > 0 ? smoothed(even, reach) : even
}
