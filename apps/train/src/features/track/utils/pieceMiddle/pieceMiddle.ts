/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackPiece } from '@loconet-web-gateway/api'

import type { MapPoint } from '../../../village/utils/villagePlan'
import piecePath from '../piecePath'

/**
 * The point halfway along a piece, which it turns round.
 * @param piece The piece.
 */
export default function pieceMiddle(piece: TrackPiece): MapPoint {
  const { points } = piecePath(piece)
  const { x, y } = points[Math.floor(points.length / 2)]
  return { x, y }
}
