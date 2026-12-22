/* SPDX-License-Identifier: GPL-3.0-or-later */
import { TRACK_FRACTION, type TrackZone } from '@loconet-web-gateway/api'

import trackPoint, {
  type TrackGeometry,
} from '../../../village/utils/trackPoint'
import type { MapPoint } from '../../../village/utils/villagePlan'
import { type HandleSide, handlePoint } from '../moveHandle'
import type { TrackJoint } from '../trackJoints'

/** Something on the track tab a finger can take hold of. */
export type TrackHit =
  | { kind: 'joint'; index: number }
  | { kind: 'handle'; index: number; side: HandleSide }
  | { kind: 'boundary'; index: number }

/** What the track tab offers to take hold of: its joints, the picked joint's handles and where the zones begin. */
export interface TrackTargets {
  joints: readonly TrackJoint[]
  selected: number | null
  zones: readonly TrackZone[]
  geometry: TrackGeometry
}

const SIDES: HandleSide[] = ['before', 'after']

/**
 * What is under a spot on the track tab: the nearest within reach of the picked joint's handles, the joints and the
 * zones' starts, the handles first where two are as near.
 * @param targets What can be taken hold of.
 * @param spot The spot, in map units.
 * @param reach How far from it counts, in map units.
 */
export default function trackHit(
  { joints, selected, zones, geometry }: TrackTargets,
  spot: MapPoint,
  reach: number
): TrackHit | null {
  const near = (point: MapPoint) =>
    Math.hypot(point.x - spot.x, point.y - spot.y)
  const candidates: [TrackHit, MapPoint][] = [
    ...(selected === null
      ? []
      : SIDES.map((side): [TrackHit, MapPoint] => [
          { kind: 'handle', index: selected, side },
          handlePoint(joints[selected], side),
        ])),
    ...joints.map((joint, index): [TrackHit, MapPoint] => [
      { kind: 'joint', index },
      joint,
    ]),
    ...zones.map((zone, index): [TrackHit, MapPoint] => [
      { kind: 'boundary', index },
      trackPoint(zone.start / TRACK_FRACTION, geometry),
    ]),
  ]
  let best: TrackHit | null = null
  let nearest = reach
  for (const [hit, point] of candidates) {
    const distance = near(point)
    if (distance < nearest) {
      best = hit
      nearest = distance
    }
  }
  return best
}
