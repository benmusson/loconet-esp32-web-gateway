/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackJoint } from '../trackJoints'

/** The fewest joints a loop keeps. */
export const FEWEST_JOINTS = 3

/**
 * The joints without one, the pieces either side joined into one whose handles reach a third of the way across.
 * A loop at its fewest joints stays as it is.
 * @param joints The joints in order.
 * @param index The joint to take out.
 */
export default function removeJoint(
  joints: readonly TrackJoint[],
  index: number
): TrackJoint[] {
  if (joints.length <= FEWEST_JOINTS) return [...joints]
  const count = joints.length
  const before = (index - 1 + count) % count
  const after = (index + 1) % count
  const a = joints[before]
  const b = joints[after]
  const reach = Math.hypot(b.x - a.x, b.y - a.y) / 3
  return joints.flatMap((joint, at) => {
    if (at === index) return []
    if (at === before) return [{ ...joint, after: reach }]
    if (at === after) return [{ ...joint, before: reach }]
    return [joint]
  })
}
