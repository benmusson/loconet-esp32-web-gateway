/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageConfig } from '@loconet-web-gateway/api'

import type { MapPoint } from '../../../../utils/geometry'
import newPiece from '../../../track/utils/newPiece'
import snapPiece from '../../../track/utils/snapPiece'
import type { AddItem } from '../addChoices'
import nextBuildingId from '../nextBuildingId'

/**
 * The layout with something new put down at a spot, as it shows while it is carried in from the things to add: a
 * piece of track snapped to a free end in reach, a building, or a piece of scenery.
 * @param layout The layout.
 * @param item What is carried.
 * @param at Where it is, in map units.
 * @param reach How near a free end a piece snaps, in map units.
 */
export default function withAdded(
  layout: VillageConfig,
  item: AddItem,
  at: MapPoint,
  reach: number
): VillageConfig {
  const spot = { x: Math.round(at.x), y: Math.round(at.y) }
  if (item.kind === 'piece') {
    const { pieces } = layout.track
    const { piece } = snapPiece(pieces, -1, newPiece(item.piece, at), reach)
    return { ...layout, track: { ...layout.track, pieces: [...pieces, piece] } }
  }
  if (item.kind === 'building') {
    const building = {
      id: nextBuildingId(layout.buildings),
      style: item.style,
      ...spot,
      name: '',
      mirror: false,
      lights: null,
    }
    return { ...layout, buildings: [...layout.buildings, building] }
  }
  const piece = {
    kind: item.scenery,
    ...spot,
    size: 100,
    tint: 0,
    mirror: false,
  }
  return { ...layout, scenery: [...layout.scenery, piece] }
}
