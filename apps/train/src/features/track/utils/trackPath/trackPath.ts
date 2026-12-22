/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackSegment, VillageTrack } from '@loconet-web-gateway/api'

import type { MapPoint } from '../../../village/utils/villagePlan'
import closingGap from '../closingGap'
import segmentPoints from '../segmentPoints'
import type { TrackPose } from '../trackPose'

/** The loop laid out piece by piece: points all the way round, and where each joint falls among them. */
export interface TrackPath {
  points: MapPoint[]
  joints: number[]
}

const FLEX: TrackSegment = {
  kind: 'flex',
  length: 0,
  radius: 0,
  turn: 0,
  x: 0,
  y: 0,
  heading: 0,
  start_handle: 0,
  end_handle: 0,
}

/**
 * The flex piece that closes the loop from where its pieces end back to its start, its handles a third of the gap.
 * @param start Where the loop starts.
 * @param gap How far the last piece ends from it.
 */
export function closingPiece(start: TrackPose, gap: number): TrackSegment {
  const reach = Math.round(gap / 3)
  return {
    ...FLEX,
    x: start.x,
    y: start.y,
    heading: start.heading,
    start_handle: reach,
    end_handle: reach,
  }
}

/**
 * Lay the loop's pieces one after another from its start, closing any gap left at the end with a flex piece.
 * @param track The loop.
 */
export default function trackPath(track: VillageTrack): TrackPath {
  const points: MapPoint[] = []
  const joints: number[] = []
  let pose: TrackPose = track.start
  const lay = (segment: TrackSegment) => {
    joints.push(points.length)
    const laid = segmentPoints(pose, segment)
    points.push(...laid.points)
    pose = laid.end
  }
  track.segments.forEach(lay)
  const gap = closingGap(pose, track.start)
  if (gap !== null) lay(closingPiece(track.start, gap))
  return { points, joints }
}
