/* SPDX-License-Identifier: GPL-3.0-or-later */
import replaceAt from '../../../../utils/replaceAt'
import type { MapPoint } from '../../../village/utils/villagePlan'
import type { TrackJoint } from '../trackJoints'
import { headingBetween, pointAlong } from '../trackPose'

/** A joint's handle: the one reaching back towards the joint before, or on towards the next. */
export type HandleSide = 'before' | 'after'

const SHORTEST = 2

/**
 * Where a joint's handle is on the map.
 * @param joint The joint.
 * @param side Which of its handles.
 */
export function handlePoint(joint: TrackJoint, side: HandleSide): MapPoint {
  const reach = side === 'after' ? joint.after : -joint.before
  return pointAlong(joint, joint.heading, reach)
}

/**
 * The joints with one joint's handle dragged to a spot: the track turns through the joint to point at it, and that
 * side's handle reaches as far as the spot. The other handle turns with it and keeps its reach.
 * @param joints The joints in order.
 * @param index The joint.
 * @param side Which handle.
 * @param spot Where the handle was dragged.
 */
export default function moveHandle(
  joints: readonly TrackJoint[],
  index: number,
  side: HandleSide,
  spot: MapPoint
): TrackJoint[] {
  const joint = joints[index]
  const reach = Math.max(
    SHORTEST,
    Math.hypot(spot.x - joint.x, spot.y - joint.y)
  )
  const toward = headingBetween(joint, spot)
  const heading = side === 'after' ? toward : (toward + 180) % 360
  return replaceAt(joints, index, { ...joint, heading, [side]: reach })
}
