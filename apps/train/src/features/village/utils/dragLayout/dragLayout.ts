/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackPiece, VillageConfig } from '@loconet-web-gateway/api'

import replaceAt from '../../../../utils/replaceAt'
import moveFlexNode from '../../../track/utils/flexNodes'
import { shiftPiece } from '../../../track/utils/movePiece'
import snapFlexEnd from '../../../track/utils/snapFlexEnd'
import snapPiece from '../../../track/utils/snapPiece'
import { headingBetween } from '../../../track/utils/trackPose'
import turnHandle from '../../../track/utils/turnHandle'
import turnPiece from '../../../track/utils/turnPiece'
import type { LayoutHit } from '../layoutHit'
import { type MapPoint, PLAN_HEIGHT, PLAN_WIDTH } from '../villagePlan'

/** A drag on the layout: what was taken hold of, where, where it is now, and the pieces that go with it. */
export interface LayoutDrag {
  hit: LayoutHit
  from: MapPoint
  to: MapPoint
  group: readonly number[] | null
  last: boolean
  reach: number
}

const clamp = (value: number, high: number) =>
  Math.round(Math.min(high, Math.max(0, value)))

function standing<T extends { x: number; y: number }>(
  item: T,
  by: MapPoint
): T {
  return {
    ...item,
    x: clamp(item.x + by.x, PLAN_WIDTH),
    y: clamp(item.y + by.y, PLAN_HEIGHT),
  }
}

type TrackHit = Extract<LayoutHit, { kind: 'piece' | 'node' | 'turn' }>

function draggedPiece(
  pieces: readonly TrackPiece[],
  hit: TrackHit,
  { from, to, last, reach }: LayoutDrag,
  by: MapPoint
): TrackPiece {
  const piece = pieces[hit.index]
  if (hit.kind === 'piece') {
    return snapPiece(pieces, hit.index, shiftPiece(piece, by), reach).piece
  }
  if (hit.kind === 'node') {
    return hit.node === 'start' || hit.node === 'end'
      ? snapFlexEnd(pieces, hit.index, hit.node, to, reach)
      : moveFlexNode(piece, hit.node, to)
  }
  const { middle } = turnHandle(piece)
  const turned = turnPiece(
    piece,
    headingBetween(middle, to) - headingBetween(middle, from)
  )
  return last ? snapPiece(pieces, hit.index, turned, reach).piece : turned
}

/**
 * The layout as a drag leaves it: a building or piece of scenery carried, a piece of track carried alone and snapped
 * to a free end in reach, or with every piece joined to it, a flex piece's end or handle moved, or a piece turned
 * round its middle and snapped when let go.
 * @param layout The layout before the drag.
 * @param drag The drag.
 */
export default function dragLayout(
  layout: VillageConfig,
  drag: LayoutDrag
): VillageConfig {
  const { hit, from, to, group } = drag
  const by = { x: to.x - from.x, y: to.y - from.y }
  if (hit.kind === 'building') {
    return {
      ...layout,
      buildings: layout.buildings.map((building) =>
        building.id === hit.id ? standing(building, by) : building
      ),
    }
  }
  if (hit.kind === 'scenery') {
    const piece = layout.scenery[hit.index]
    return {
      ...layout,
      scenery: replaceAt(layout.scenery, hit.index, standing(piece, by)),
      scenery_saved: true,
    }
  }
  const pieces = layout.track.pieces
  const moved =
    hit.kind === 'piece' && group
      ? pieces.map((piece, index) =>
          group.includes(index) ? shiftPiece(piece, by) : piece
        )
      : replaceAt(pieces, hit.index, draggedPiece(pieces, hit, drag, by))
  return { ...layout, track: { ...layout.track, pieces: moved } }
}
