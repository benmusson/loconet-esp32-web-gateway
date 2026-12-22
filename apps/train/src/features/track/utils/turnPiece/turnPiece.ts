/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackPiece } from '@loconet-web-gateway/api'

import movePiece from '../movePiece'
import pieceMiddle from '../pieceMiddle'

/**
 * A piece turned round its middle.
 * @param piece The piece.
 * @param degrees How far, clockwise on the map.
 */
export default function turnPiece(
  piece: TrackPiece,
  degrees: number
): TrackPiece {
  return movePiece(piece, {
    turn: Math.round(degrees),
    about: pieceMiddle(piece),
    by: { x: 0, y: 0 },
  })
}
