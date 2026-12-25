/* SPDX-License-Identifier: GPL-3.0-or-later */
import { headingVector, type MapPoint } from '../../../../utils/geometry'
import {
  HORIZON,
  PLAN_HEIGHT,
  PLAN_WIDTH,
} from '../../../village/utils/villagePlan'
import type { TrackJoint } from '../trackJoints'

/** How far the track keeps from the sky and the edges of the plan, in map units. */
export const GROUND_MARGIN = 12

const LOW = { x: GROUND_MARGIN, y: HORIZON + GROUND_MARGIN }
const HIGH = { x: PLAN_WIDTH - GROUND_MARGIN, y: PLAN_HEIGHT - GROUND_MARGIN }

const clamp = (value: number, low: number, high: number) =>
  Math.min(high, Math.max(low, value))

function room(from: MapPoint, heading: number): number {
  const step = headingVector(heading)
  const axis = (along: number, at: number, low: number, high: number) => {
    if (along > 1e-9) return (high - at) / along
    if (along < -1e-9) return (low - at) / along
    return Number.POSITIVE_INFINITY
  }
  return Math.min(
    axis(step.x, from.x, LOW.x, HIGH.x),
    axis(step.y, from.y, LOW.y, HIGH.y)
  )
}

/**
 * The joints kept on the snow: each joint moved inside the ground of the plan, clear of the sky and the edges by a
 * margin, and each handle shortened so it ends inside too. A curve never leaves the box round its joints and
 * handles, so the whole loop stays on the ground; a joint dragged past the edge stops there.
 * @param joints The joints in order.
 */
export default function keepOnGround(
  joints: readonly TrackJoint[]
): TrackJoint[] {
  return joints.map((joint) => {
    const at = {
      x: clamp(joint.x, LOW.x, HIGH.x),
      y: clamp(joint.y, LOW.y, HIGH.y),
    }
    return {
      ...joint,
      ...at,
      after: Math.min(joint.after, room(at, joint.heading)),
      before: Math.min(joint.before, room(at, joint.heading + 180)),
    }
  })
}
