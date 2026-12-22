/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackPiece } from '@loconet-web-gateway/api'

import type { MapPoint } from '../../../village/utils/villagePlan'
import { wholePose } from '../placedPiece'
import type { TrackPose } from '../trackPose'

/** A move of a piece as a whole: turned round a point, then shifted. */
export interface PieceMove {
  turn: number
  about: MapPoint
  by: MapPoint
}

function moved(pose: TrackPose, { turn, about, by }: PieceMove): TrackPose {
  const radians = (turn * Math.PI) / 180
  const dx = pose.x - about.x
  const dy = pose.y - about.y
  return {
    x: about.x + dx * Math.cos(radians) - dy * Math.sin(radians) + by.x,
    y: about.y + dx * Math.sin(radians) + dy * Math.cos(radians) + by.y,
    heading: pose.heading + turn,
  }
}

/**
 * A piece moved as a whole, its shape kept, rounded to whole map units and degrees.
 * @param piece The piece.
 * @param move How far it turns, round which point, and how far it shifts after.
 */
export default function movePiece(
  piece: TrackPiece,
  move: PieceMove
): TrackPiece {
  const start = wholePose(moved(piece, move))
  if (piece.kind !== 'flex') return { ...piece, ...start }
  const end = wholePose(
    moved({ x: piece.end_x, y: piece.end_y, heading: piece.end_heading }, move)
  )
  return {
    ...piece,
    ...start,
    end_x: end.x,
    end_y: end.y,
    end_heading: end.heading,
  }
}

/**
 * A piece shifted without turning.
 * @param piece The piece.
 * @param by How far.
 */
export const shiftPiece = (piece: TrackPiece, by: MapPoint): TrackPiece =>
  movePiece(piece, { turn: 0, about: { x: 0, y: 0 }, by })
