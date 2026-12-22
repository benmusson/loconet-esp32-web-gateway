/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackPiece, TrackPieceKind } from '@loconet-web-gateway/api'

import type { MapPoint } from '../../../village/utils/villagePlan'
import { shiftPiece } from '../movePiece'
import pieceMiddle from '../pieceMiddle'
import placedPiece from '../placedPiece'
import {
  CURVE_RADIUS,
  curvePiece,
  straightPiece,
  TURN_STEP,
} from '../trackPieces'

/** How long a new straight or flex piece is, in map units. */
export const NEW_LENGTH = 60

const NEW_TURN = TURN_STEP * 2

function laid(kind: TrackPieceKind): TrackPiece {
  const start = { x: 0, y: 0, heading: 0 }
  if (kind === 'straight') return placedPiece(start, straightPiece(NEW_LENGTH))
  if (kind === 'curve') {
    return placedPiece(start, curvePiece(CURVE_RADIUS, NEW_TURN))
  }
  return {
    ...placedPiece(start, { ...straightPiece(0), kind: 'flex' }),
    end_x: NEW_LENGTH,
    start_handle: NEW_LENGTH / 3,
    end_handle: NEW_LENGTH / 3,
  }
}

/**
 * A new piece of a kind lying across the map with its middle at a spot: a short straight, a curve of a twelfth of a
 * turn, or a flex piece as long as the straight.
 * @param kind Which kind.
 * @param at Where its middle goes.
 */
export default function newPiece(
  kind: TrackPieceKind,
  at: MapPoint
): TrackPiece {
  const piece = laid(kind)
  const middle = pieceMiddle({ ...piece, x: 0, y: 0 })
  return shiftPiece(piece, { x: at.x - middle.x, y: at.y - middle.y })
}
