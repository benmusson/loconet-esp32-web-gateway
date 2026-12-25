/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackPiece } from '@loconet-web-gateway/api'

import { oppositeHeading } from '../../../../utils/geometry'
import piecePath from '../piecePath'

/** Which end of a piece: 0 where it starts, 1 where it ends. */
export type PieceSide = 0 | 1

/** One end of a piece: which piece and end, where it is and the way the track leaves the piece there. */
export interface PieceEnd {
  piece: number
  side: PieceSide
  x: number
  y: number
  heading: number
}

/**
 * Both ends of every piece, the ends of piece i at 2i and 2i + 1, each facing out of its piece.
 * @param pieces The pieces.
 */
export default function pieceEnds(pieces: readonly TrackPiece[]): PieceEnd[] {
  return pieces.flatMap((piece, index): PieceEnd[] => {
    const { start, end } = piecePath(piece)
    return [
      {
        piece: index,
        side: 0,
        ...start,
        heading: oppositeHeading(start.heading),
      },
      { piece: index, side: 1, ...end },
    ]
  })
}

/**
 * The index of an end among all the ends.
 * @param piece The piece.
 * @param side Which end.
 */
export const endIndex = (piece: number, side: PieceSide): number =>
  piece * 2 + side
