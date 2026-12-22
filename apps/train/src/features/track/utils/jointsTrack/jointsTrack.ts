/* SPDX-License-Identifier: GPL-3.0-or-later */
import {
  type TrackSegment,
  VILLAGE_DEPTH,
  VILLAGE_WIDTH,
  type VillageTrack,
} from '@loconet-web-gateway/api'

import keepOnGround from '../keepOnGround'
import type { TrackJoint } from '../trackJoints'

const clamp = (value: number, high: number) =>
  Math.min(high, Math.max(0, Math.round(value)))

const heading = (degrees: number) => ((Math.round(degrees) % 360) + 360) % 360

const reach = (length: number) =>
  Math.min(VILLAGE_WIDTH, Math.max(0, Math.floor(length + 1e-6)))

function place(joint: TrackJoint) {
  return {
    x: clamp(joint.x, VILLAGE_WIDTH),
    y: clamp(joint.y, VILLAGE_DEPTH),
    heading: heading(joint.heading),
  }
}

/**
 * The loop through joints as flex pieces from each joint to the next and from the last back to the first, kept on the
 * ground of the plan and rounded to whole map units and degrees.
 * @param joints The joints in order, at least two.
 * @param zones Where the zones lie along the loop.
 */
export default function jointsTrack(
  joints: readonly TrackJoint[],
  zones: VillageTrack['zones'] = []
): VillageTrack {
  const grounded = keepOnGround(joints)
  const segments = grounded.map((joint, index): TrackSegment => {
    const next = grounded[(index + 1) % grounded.length]
    return {
      kind: 'flex',
      length: 0,
      radius: 0,
      turn: 0,
      ...place(next),
      start_handle: reach(joint.after),
      end_handle: reach(next.before),
    }
  })
  return { start: place(grounded[0]), segments, zones }
}
