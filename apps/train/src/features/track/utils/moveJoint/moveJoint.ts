/* SPDX-License-Identifier: GPL-3.0-or-later */
import replaceAt from '../../../../utils/replaceAt'
import type { MapPoint } from '../../../village/utils/villagePlan'
import type { TrackJoint } from '../trackJoints'

/**
 * The joints with one moved to a new spot, its heading and handles kept.
 * @param joints The joints in order.
 * @param index The joint to move.
 * @param spot Where it goes.
 */
export default function moveJoint(
  joints: readonly TrackJoint[],
  index: number,
  spot: MapPoint
): TrackJoint[] {
  return replaceAt(joints, index, { ...joints[index], x: spot.x, y: spot.y })
}
