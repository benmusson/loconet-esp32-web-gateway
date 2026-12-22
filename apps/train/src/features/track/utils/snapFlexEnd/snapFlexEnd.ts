/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackPiece } from '@loconet-web-gateway/api'

import type { MapPoint } from '../../../village/utils/villagePlan'
import moveFlexNode from '../flexNodes'
import freeEnds from '../freeEnds'
import { SNAP_REACH } from '../snapPiece'

/**
 * A flex piece with one end dragged to a spot, meeting a free end of another piece exactly and facing it when it
 * comes within reach of one.
 * @param pieces The pieces.
 * @param index The flex piece.
 * @param side Which end: its start or its end.
 * @param spot Where the end was dragged.
 * @param reach How near counts, in map units.
 */
export default function snapFlexEnd(
  pieces: readonly TrackPiece[],
  index: number,
  side: 'start' | 'end',
  spot: MapPoint,
  reach = SNAP_REACH
): TrackPiece {
  const piece = pieces[index]
  const near = freeEnds(pieces, index)
    .map((end) => ({
      end,
      distance: Math.hypot(end.x - spot.x, end.y - spot.y),
    }))
    .filter(({ distance }) => distance <= reach)
    .sort((a, b) => a.distance - b.distance)[0]
  if (!near) return moveFlexNode(piece, side, spot)
  const { end } = near
  const heading = side === 'start' ? end.heading : end.heading + 180
  return moveFlexNode(piece, side, end, heading)
}
