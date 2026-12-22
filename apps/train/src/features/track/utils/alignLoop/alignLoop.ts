/* SPDX-License-Identifier: GPL-3.0-or-later */
import trackPoint, {
  type TrackGeometry,
} from '../../../village/utils/trackPoint'
import { loopArea } from '../fitStroke'
import reverseJoints from '../reverseJoints'
import type { TrackJoint } from '../trackJoints'

/**
 * A new loop turned to match the one it replaces: running the same way round, and starting at the joint nearest where
 * the old one started, so forward and the learned zones stay much as they were.
 * @param joints The new loop's joints.
 * @param previous The loop it replaces.
 */
export default function alignLoop(
  joints: readonly TrackJoint[],
  previous: TrackGeometry
): TrackJoint[] {
  const clockwise = loopArea(joints) > 0
  const wasClockwise = loopArea(previous.points) > 0
  const turned =
    clockwise === wasClockwise ? [...joints] : reverseJoints(joints)
  const start = trackPoint(0, previous)
  const distances = turned.map((joint) =>
    Math.hypot(joint.x - start.x, joint.y - start.y)
  )
  const first = distances.indexOf(Math.min(...distances))
  return [...turned.slice(first), ...turned.slice(0, first)]
}
