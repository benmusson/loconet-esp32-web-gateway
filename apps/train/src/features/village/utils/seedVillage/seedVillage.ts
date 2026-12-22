/* SPDX-License-Identifier: GPL-3.0-or-later */
import type {
  TrainZone,
  VillageBuilding,
  VillageStyle,
} from '@loconet-web-gateway/api'

import isHouse from '../isHouse'
import placeZones from '../placeZones'
import type { TrackGeometry } from '../trackPoint'
import villageSprites from '../villageSprites'

/**
 * The village to start from when none is saved: each house the plan draws round the zones, as a building in its own
 * style where the plan has it, numbered from 1 in plan order, unnamed and without lights.
 * @param zones The zones, in order.
 * @param geometry The track's shape.
 */
export default function seedVillage(
  zones: readonly TrainZone[],
  geometry: TrackGeometry
): VillageBuilding[] {
  const { taken } = placeZones(zones, geometry, 1, [])
  return villageSprites(geometry, taken)
    .filter(({ kind }) => isHouse(kind))
    .map(({ kind, x, y }, index) => ({
      id: index + 1,
      style: kind as VillageStyle,
      x: Math.round(x),
      y: Math.round(y),
      name: '',
      mirror: false,
      lights: null,
    }))
}
