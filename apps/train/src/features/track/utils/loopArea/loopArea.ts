/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { MapPoint } from '../../../village/utils/villagePlan'

/**
 * The area a closed line encloses, positive when it runs clockwise on the map.
 * @param points The line's points, in order.
 */
export default function loopArea(points: readonly MapPoint[]): number {
  return (
    points.reduce((sum, point, index) => {
      const next = points[(index + 1) % points.length]
      return sum + point.x * next.y - next.x * point.y
    }, 0) / 2
  )
}
