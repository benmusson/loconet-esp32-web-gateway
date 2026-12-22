/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackPiece } from '@loconet-web-gateway/api'

import type { MapPoint } from '../../../village/utils/villagePlan'
import segmentPoints from '../segmentPoints'
import type { ChainSegment } from '../trackChain'
import type { TrackPose } from '../trackPose'

/** A piece laid where it lies: points along it from its start to its end, and the poses at both ends. */
export interface LaidPiece {
  points: MapPoint[]
  start: TrackPose
  end: TrackPose
}

/**
 * A piece seen as one link of a run laid from its start.
 * @param piece The piece.
 */
export function pieceSegment(piece: TrackPiece): ChainSegment {
  return {
    kind: piece.kind,
    length: piece.length,
    radius: piece.radius,
    turn: piece.turn,
    x: piece.end_x,
    y: piece.end_y,
    heading: piece.end_heading,
    start_handle: piece.start_handle,
    end_handle: piece.end_handle,
  }
}

/**
 * Where a piece starts, as a pose.
 * @param piece The piece.
 */
export const pieceStart = ({ x, y, heading }: TrackPiece): TrackPose => ({
  x,
  y,
  heading,
})

/**
 * Lay a piece where it lies.
 * @param piece The piece.
 */
export default function piecePath(piece: TrackPiece): LaidPiece {
  const start = pieceStart(piece)
  const laid = segmentPoints(start, pieceSegment(piece))
  return { points: [...laid.points, laid.end], start, end: laid.end }
}
