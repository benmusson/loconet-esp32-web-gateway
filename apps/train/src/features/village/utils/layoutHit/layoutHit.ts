/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageConfig } from '@loconet-web-gateway/api'

import {
  FLEX_NODES,
  type FlexNode,
  flexNodePoint,
} from '../../../track/utils/flexNodes'
import piecePath from '../../../track/utils/piecePath'
import turnHandle from '../../../track/utils/turnHandle'
import buildingBox from '../buildingBox'
import itemAt from '../itemAt'
import sceneryBox from '../sceneryBox'
import type { MapPoint } from '../villagePlan'

/** Something on the layout a finger or pointer can take hold of. */
export type LayoutHit =
  | { kind: 'building'; id: number }
  | { kind: 'scenery'; index: number }
  | { kind: 'piece'; index: number }
  | { kind: 'node'; index: number; node: FlexNode }
  | { kind: 'turn'; index: number }

/** What is picked on the layout: a building, a piece of scenery or a piece of track. */
export type LayoutPick =
  | { kind: 'building'; id: number }
  | { kind: 'scenery'; index: number }
  | { kind: 'piece'; index: number }

const ON_RAILS = 8
const SCENERY_IDS = 100_000

const near = (a: MapPoint, b: MapPoint, reach: number) =>
  Math.hypot(a.x - b.x, a.y - b.y) <= reach

function handleAt(
  layout: VillageConfig,
  picked: LayoutPick | null,
  point: MapPoint,
  reach: number
): LayoutHit | null {
  if (picked?.kind !== 'piece') return null
  const piece = layout.track.pieces[picked.index]
  if (!piece) return null
  const index = picked.index
  if (piece.kind === 'flex') {
    const node = FLEX_NODES.find((each) =>
      near(flexNodePoint(piece, each), point, reach)
    )
    if (node) return { kind: 'node', index, node }
  }
  return near(turnHandle(piece).handle, point, reach)
    ? { kind: 'turn', index }
    : null
}

function pieceAt(layout: VillageConfig, point: MapPoint, reach: number) {
  let best: { index: number; distance: number } | null = null
  layout.track.pieces.forEach((piece, index) => {
    for (const each of piecePath(piece).points) {
      const distance = Math.hypot(each.x - point.x, each.y - point.y)
      if (distance <= reach && (!best || distance < best.distance)) {
        best = { index, distance }
      }
    }
  })
  return best as { index: number; distance: number } | null
}

function standingAt(layout: VillageConfig, point: MapPoint, reach: number) {
  const items = [
    ...layout.buildings.map((building) => ({
      id: building.id,
      x: building.x,
      y: building.y,
      box: buildingBox(building),
    })),
    ...layout.scenery.map((piece, index) => ({
      id: SCENERY_IDS + index,
      x: piece.x,
      y: piece.y,
      box: sceneryBox(piece),
    })),
  ]
  const item = itemAt(items, point, reach)
  if (!item) return null
  return item.id >= SCENERY_IDS
    ? ({ kind: 'scenery', index: item.id - SCENERY_IDS } as const)
    : ({ kind: 'building', id: item.id } as const)
}

/**
 * What a touch takes hold of: the picked piece's handles first, then the rails of a piece right under it, then a
 * building or piece of scenery, then a piece of track within reach, or nothing.
 * @param layout The layout.
 * @param picked What is picked, whose handles come first.
 * @param point Where the touch is, in map units.
 * @param reach How far a touch reaches, in map units.
 */
export default function layoutHit(
  layout: VillageConfig,
  picked: LayoutPick | null,
  point: MapPoint,
  reach: number
): LayoutHit | null {
  const handle = handleAt(layout, picked, point, reach)
  if (handle) return handle
  const piece = pieceAt(layout, point, reach)
  if (piece && piece.distance <= ON_RAILS) {
    return { kind: 'piece', index: piece.index }
  }
  const standing = standingAt(layout, point, reach)
  if (standing) return standing
  return piece ? { kind: 'piece', index: piece.index } : null
}

/**
 * Whether two picks are the same thing.
 * @param a One pick, or nothing.
 * @param b The other.
 */
export function samePick(a: LayoutPick | null, b: LayoutPick | null): boolean {
  if (!a || !b) return a === b
  if (a.kind === 'building' || b.kind === 'building') {
    return a.kind === b.kind && 'id' in a && 'id' in b && a.id === b.id
  }
  return a.kind === b.kind && a.index === b.index
}
