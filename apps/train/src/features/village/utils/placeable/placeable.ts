/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageBuilding } from '@loconet-web-gateway/api'

import buildingBox from '../buildingBox'
import clearOfTrack from '../clearOfTrack'
import type { TrackGeometry } from '../trackPoint'

const RAIL_CLEAR = 6

/**
 * Whether a building may stand where it is: clear of the rails and its base on the snow.
 * @param building The building.
 * @param geometry The track's shape.
 */
export default function placeable(
  building: Pick<VillageBuilding, 'style' | 'x' | 'y'>,
  geometry: TrackGeometry
): boolean {
  const onSnow =
    building.y > geometry.horizon &&
    building.y <= geometry.height &&
    building.x >= 0 &&
    building.x <= geometry.width
  return onSnow && clearOfTrack(buildingBox(building), geometry, RAIL_CLEAR)
}
