/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { MapPoint } from '../../../village/utils/villagePlan'
import { handlePoint } from '../moveHandle'
import type { TrackJoint } from '../trackJoints'
import { headingBetween } from '../trackPose'

const halfway = (a: MapPoint, b: MapPoint) => ({
  x: (a.x + b.x) / 2,
  y: (a.y + b.y) / 2,
})

const distance = (a: MapPoint, b: MapPoint) => Math.hypot(b.x - a.x, b.y - a.y)

/**
 * The joints with a new one halfway along the piece after a joint, the piece's shape unchanged.
 * @param joints The joints in order.
 * @param index The joint the piece starts from.
 */
export default function splitSpan(
  joints: readonly TrackJoint[],
  index: number
): TrackJoint[] {
  const count = joints.length
  const next = (index + 1) % count
  const from = joints[index]
  const to = joints[next]
  const out = handlePoint(from, 'after')
  const back = handlePoint(to, 'before')
  const first = halfway(from, out)
  const middle = halfway(out, back)
  const last = halfway(back, to)
  const left = halfway(first, middle)
  const right = halfway(middle, last)
  const point = halfway(left, right)
  const added: TrackJoint = {
    ...point,
    heading: headingBetween(left, right),
    before: distance(left, point),
    after: distance(point, right),
  }
  const result = joints.map((joint, at) => {
    if (at === index) return { ...joint, after: distance(from, first) }
    if (at === next) return { ...joint, before: distance(last, to) }
    return joint
  })
  result.splice(index + 1, 0, added)
  return result
}
