/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageBuilding } from '@loconet-web-gateway/api'

import placeable from '../placeable'
import type { TrackGeometry } from '../trackPoint'

/**
 * The village's buildings that stand where none may: on the track or off the snow, as can happen when a new track is
 * laid under them. They stay where they are until moved.
 * @param buildings The village's buildings.
 * @param geometry The track's shape.
 */
export default function buildingsOnTrack(
  buildings: readonly VillageBuilding[],
  geometry: TrackGeometry
): VillageBuilding[] {
  return buildings.filter((building) => !placeable(building, geometry))
}
