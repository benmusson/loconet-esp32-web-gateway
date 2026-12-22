/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackSegment, VillageTrack } from '@loconet-web-gateway/api'

import {
  HORIZON,
  type MapPoint,
  PLAN_HEIGHT,
  PLAN_WIDTH,
} from '../../../village/utils/villagePlan'
import { GROUND_MARGIN } from '../keepOnGround'
import { PIECE_SIDE_MARGIN } from '../piecesOnGround'
import segmentPoints from '../segmentPoints'
import trackEnd from '../trackEnd'
import { STRAIGHT_UNIT } from '../trackPieces'

/** How close a new piece may come to track already laid, in map units. */
export const TRACK_CLEARANCE = 14

const HOME = STRAIGHT_UNIT * 2

const onGround = ({ x, y }: MapPoint) =>
  x >= PIECE_SIDE_MARGIN &&
  x <= PLAN_WIDTH - PIECE_SIDE_MARGIN &&
  y >= HORIZON + GROUND_MARGIN &&
  y <= PLAN_HEIGHT - GROUND_MARGIN

/**
 * The points of an open track's pieces, laid one after another from its start, with no piece closing the gap.
 * @param track The open track.
 */
export function laidPoints(track: VillageTrack): MapPoint[] {
  const points: MapPoint[] = []
  let pose = track.start
  for (const segment of track.segments) {
    const piece = segmentPoints(pose, segment)
    points.push(...piece.points)
    pose = piece.end
  }
  return [...points, trackEnd(track)]
}

/**
 * The points a new piece would lay at the end of an open track.
 * @param track The open track.
 * @param segment The new piece.
 */
export function nextPiece(
  track: VillageTrack,
  segment: TrackSegment
): MapPoint[] {
  const piece = segmentPoints(trackEnd(track), segment)
  return [...piece.points, piece.end]
}

/**
 * An open track with a piece added at its end, or null when the piece would leave the ground or run over track
 * already laid. Coming back to the start, where the loop will close, is allowed.
 * @param track The open track.
 * @param segment The new piece.
 */
export default function appendPiece(
  track: VillageTrack,
  segment: TrackSegment
): VillageTrack | null {
  const points = nextPiece(track, segment)
  if (!points.every(onGround)) return null
  const existing = laidPoints(track)
  const end = trackEnd(track)
  const near = (a: MapPoint, b: MapPoint) => Math.hypot(a.x - b.x, a.y - b.y)
  const clashes = points.some((point) => {
    if (near(point, end) < HOME || near(point, track.start) < HOME) return false
    return existing.some(
      (other) =>
        near(other, end) >= HOME && near(other, point) < TRACK_CLEARANCE
    )
  })
  if (clashes) return null
  return { ...track, segments: [...track.segments, segment] }
}
