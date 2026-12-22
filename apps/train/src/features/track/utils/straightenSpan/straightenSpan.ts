/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackJoint } from '../trackJoints'
import { headingBetween } from '../trackPose'

/**
 * The joints with the piece after a joint made straight: both its ends turn to point along it and its handles reach a
 * third of the way, so the pieces either side bend to meet it.
 * @param joints The joints in order.
 * @param index The joint the piece starts from.
 */
export default function straightenSpan(
  joints: readonly TrackJoint[],
  index: number
): TrackJoint[] {
  const next = (index + 1) % joints.length
  const from = joints[index]
  const to = joints[next]
  const heading = headingBetween(from, to)
  const reach = Math.hypot(to.x - from.x, to.y - from.y) / 3
  return joints.map((joint, at) => {
    if (at === index) return { ...joint, heading, after: reach }
    if (at === next) return { ...joint, heading, before: reach }
    return joint
  })
}
