/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { MapPoint } from '../../../village/utils/villagePlan'
import type { TrackJoint } from '../trackJoints'
import { headingBetween } from '../trackPose'

const knot = (a: MapPoint, b: MapPoint) =>
  Math.max(1e-6, Math.hypot(b.x - a.x, b.y - a.y) ** 0.5)

function joint(before: MapPoint, at: MapPoint, after: MapPoint): TrackJoint {
  const back = knot(before, at)
  const ahead = knot(at, after)
  const slope = (axis: 'x' | 'y') =>
    (at[axis] - before[axis]) / back -
    (after[axis] - before[axis]) / (back + ahead) +
    (after[axis] - at[axis]) / ahead
  const tangent = { x: slope('x'), y: slope('y') }
  const speed = Math.hypot(tangent.x, tangent.y)
  return {
    ...at,
    heading: headingBetween({ x: 0, y: 0 }, tangent),
    before: (speed * back) / 3,
    after: (speed * ahead) / 3,
  }
}

/**
 * The joints of a smooth closed loop through points: the same curve as a centripetal Catmull-Rom spline, which never
 * loops or overshoots, with a joint at every point.
 * @param points The points the loop passes through, in order.
 */
export default function loopThrough(points: readonly MapPoint[]): TrackJoint[] {
  const count = points.length
  const at = (index: number) => points[(index + count) % count]
  return points.map((point, index) =>
    joint(at(index - 1), point, at(index + 1))
  )
}
