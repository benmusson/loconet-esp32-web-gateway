/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type TrackPiece, VILLAGE_WIDTH } from '@loconet-web-gateway/api'

import type { MapPoint } from '../../../village/utils/villagePlan'
import { wholeHeading, wholePose } from '../placedPiece'
import { headingBetween, pointAlong } from '../trackPose'

/** A point of a flex piece to drag: either end, or the handle reaching out from either end. */
export type FlexNode = 'start' | 'end' | 'start_handle' | 'end_handle'

/** The points of a flex piece, in the order they are drawn. */
export const FLEX_NODES: readonly FlexNode[] = [
  'start',
  'start_handle',
  'end_handle',
  'end',
]

const SHORTEST = 2

/**
 * Where a point of a flex piece is on the map.
 * @param piece The flex piece.
 * @param node Which point.
 */
export function flexNodePoint(piece: TrackPiece, node: FlexNode): MapPoint {
  const end = { x: piece.end_x, y: piece.end_y }
  if (node === 'start') return { x: piece.x, y: piece.y }
  if (node === 'end') return end
  if (node === 'start_handle') {
    return pointAlong(piece, piece.heading, piece.start_handle)
  }
  return pointAlong(end, piece.end_heading, -piece.end_handle)
}

const reach = (from: MapPoint, to: MapPoint) =>
  Math.min(
    VILLAGE_WIDTH,
    Math.max(SHORTEST, Math.round(Math.hypot(to.x - from.x, to.y - from.y)))
  )

/**
 * A flex piece with one of its points dragged to a spot. An end moves and keeps its heading unless one is given; a
 * handle turns the track at its end to point along it and reaches as far as the spot.
 * @param piece The flex piece.
 * @param node Which point.
 * @param spot Where it was dragged.
 * @param heading For an end, the way the track runs there, if it changes.
 */
export default function moveFlexNode(
  piece: TrackPiece,
  node: FlexNode,
  spot: MapPoint,
  heading?: number
): TrackPiece {
  if (node === 'start') {
    return {
      ...piece,
      ...wholePose({ ...spot, heading: heading ?? piece.heading }),
    }
  }
  if (node === 'end') {
    const end = wholePose({ ...spot, heading: heading ?? piece.end_heading })
    return { ...piece, end_x: end.x, end_y: end.y, end_heading: end.heading }
  }
  if (node === 'start_handle') {
    return {
      ...piece,
      heading: wholeHeading(headingBetween(piece, spot)),
      start_handle: reach(piece, spot),
    }
  }
  const end = { x: piece.end_x, y: piece.end_y }
  return {
    ...piece,
    end_heading: wholeHeading(headingBetween(spot, end)),
    end_handle: reach(end, spot),
  }
}
