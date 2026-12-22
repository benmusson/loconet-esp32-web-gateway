/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackJoint } from '../trackJoints'

/**
 * The same loop run the other way: from the same first joint through the others in reverse, each heading turned
 * round and its handles swapped.
 * @param joints The joints in order.
 */
export default function reverseJoints(
  joints: readonly TrackJoint[]
): TrackJoint[] {
  if (joints.length === 0) return []
  const [first, ...rest] = joints
  return [first, ...rest.reverse()].map((joint) => ({
    ...joint,
    heading: (joint.heading + 180) % 360,
    before: joint.after,
    after: joint.before,
  }))
}
