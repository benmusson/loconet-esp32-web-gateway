/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackPiece } from '@loconet-web-gateway/api'

import { distance } from '../../../../utils/geometry'
import freeEnds from '../freeEnds'
import movePiece from '../movePiece'
import pieceEnds, { type PieceEnd } from '../pieceEnds'

/** How near a piece's end must come to a free end to snap to it, in map units. */
export const SNAP_REACH = 14

/** A piece after a move, and the free end it snapped to, if any. */
export interface Snapped {
  piece: TrackPiece
  to: PieceEnd | null
}

/**
 * A piece being put down: when one of its ends comes within reach of a free end of another piece, it turns and shifts
 * so that end meets that one exactly, facing it; otherwise it stays where it is.
 * @param pieces The pieces.
 * @param index Which of them is being put down, or -1 for a new one.
 * @param piece Where it is being put down.
 * @param reach How near counts, in map units.
 */
export default function snapPiece(
  pieces: readonly TrackPiece[],
  index: number,
  piece: TrackPiece,
  reach = SNAP_REACH
): Snapped {
  const targets = freeEnds(pieces, index)
  let best: { mine: PieceEnd; to: PieceEnd; distance: number } | null = null
  for (const mine of pieceEnds([piece])) {
    for (const to of targets) {
      const away = distance(mine, to)
      if (away <= reach && (!best || away < best.distance)) {
        best = { mine, to, distance: away }
      }
    }
  }
  if (!best) return { piece, to: null }
  const { mine, to } = best
  return {
    piece: movePiece(piece, {
      turn: to.heading + 180 - mine.heading,
      about: mine,
      by: { x: to.x - mine.x, y: to.y - mine.y },
    }),
    to,
  }
}
