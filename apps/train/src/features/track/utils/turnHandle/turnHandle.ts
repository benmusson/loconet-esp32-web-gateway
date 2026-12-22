/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackPiece } from '@loconet-web-gateway/api'

import type { MapPoint } from '../../../village/utils/villagePlan'
import piecePath from '../piecePath'
import { headingBetween, pointAlong } from '../trackPose'

/** How far from a piece's middle its turning handle stands, in map units. */
export const TURN_REACH = 26

/**
 * Where the handle that turns a picked piece stands: beside its middle, off to its left.
 * @param piece The piece.
 */
export default function turnHandle(piece: TrackPiece): {
  middle: MapPoint
  handle: MapPoint
} {
  const { points } = piecePath(piece)
  const at = Math.floor(points.length / 2)
  const middle = points[at]
  const ahead = points[Math.min(points.length - 1, at + 1)]
  const behind = points[Math.max(0, at - 1)]
  const heading = headingBetween(behind, ahead)
  return {
    middle: { x: middle.x, y: middle.y },
    handle: pointAlong(middle, heading - 90, TURN_REACH),
  }
}
