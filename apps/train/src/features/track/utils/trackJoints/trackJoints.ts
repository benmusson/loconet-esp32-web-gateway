/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackSegment, VillageTrack } from '@loconet-web-gateway/api'

import closingGap from '../closingGap'
import segmentPoints from '../segmentPoints'
import type { TrackPose } from '../trackPose'

/** A joint of the loop: where it is, which way the track runs through it and how far its handles reach either side. */
export interface TrackJoint extends TrackPose {
  before: number
  after: number
}

const ARC_HANDLE = 4 / 3

function reaches(segment: TrackSegment): [number, number] {
  if (segment.kind === 'flex') return [segment.start_handle, segment.end_handle]
  if (segment.kind === 'straight') {
    return [segment.length / 3, segment.length / 3]
  }
  const quarter = (Math.abs(segment.turn) * Math.PI) / 720
  const reach = ARC_HANDLE * Math.tan(quarter) * segment.radius
  return [reach, reach]
}

/**
 * The loop as joints to move by hand: one where it starts and one where each piece ends, every piece between two
 * joints taken as a flex piece of much the same shape. A gap left at the end is closed by one more piece back to the
 * start.
 * @param track The loop.
 */
export default function trackJoints(track: VillageTrack): TrackJoint[] {
  const joints: TrackJoint[] = [{ ...track.start, before: 0, after: 0 }]
  let pose: TrackPose = track.start
  for (const segment of track.segments) {
    const [after, before] = reaches(segment)
    joints[joints.length - 1].after = after
    pose = segmentPoints(pose, segment).end
    joints.push({ ...pose, before, after: 0 })
  }
  const gap = closingGap(pose, track.start)
  if (gap === null && joints.length > 1) {
    const last = joints.pop() as TrackJoint
    joints[0].before = last.before
    return joints
  }
  const reach = (gap ?? 0) / 3
  joints[joints.length - 1].after = reach
  joints[0].before = reach
  return joints
}
