/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageScenery } from '@loconet-web-gateway/api'

import clearOfTrack from '../clearOfTrack'
import isHouse from '../isHouse'
import { type MapBox, overlaps } from '../mapBox'
import sceneryBox from '../sceneryBox'
import { SPRITES } from '../sceneryPlan'
import type { TrackGeometry } from '../trackPoint'

const RAIL_CLEAR = 8
const TINTS = 12

/**
 * The scenery to start from when none is saved: each tree, lamp, carriage and the rest of the plan, as the map has
 * always drawn them, leaving out any the track covers or that something already placed stands on.
 * @param geometry The track's shape.
 * @param taken What already takes room, such as the buildings and the zones' own scenery.
 */
export default function seedScenery(
  geometry: TrackGeometry,
  taken: readonly MapBox[]
): VillageScenery[] {
  return SPRITES.flatMap(([kind, x, y, scale, tint]) => {
    if (isHouse(kind)) return []
    const piece: VillageScenery = {
      kind: kind as VillageScenery['kind'],
      x: Math.round(x),
      y: Math.round(y),
      size: Math.round(scale * 100),
      tint: tint % TINTS,
      mirror: false,
    }
    const box = sceneryBox(piece)
    const covered =
      !clearOfTrack(box, geometry, RAIL_CLEAR) ||
      taken.some((other) => overlaps(box, other))
    return covered ? [] : [piece]
  })
}
