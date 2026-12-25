/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackPiece } from '@loconet-web-gateway/api'

import pieceEnds, { type PieceEnd } from '../pieceEnds'
import trackJoins from '../trackJoins'

/**
 * The ends joined to nothing, leaving one piece out as though it were lifted away.
 * @param pieces The pieces.
 * @param lifted The piece to leave out, or -1 for none.
 */
export default function freeEnds(
  pieces: readonly TrackPiece[],
  lifted = -1
): PieceEnd[] {
  const ends = pieceEnds(pieces).filter(({ piece }) => piece !== lifted)
  const partners = trackJoins(ends)
  return ends.filter((_, index) => partners[index] === null)
}
