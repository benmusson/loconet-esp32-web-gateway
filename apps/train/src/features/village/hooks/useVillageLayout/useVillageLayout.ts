/* SPDX-License-Identifier: GPL-3.0-or-later */
import type {
  TrainZone,
  VillageBuilding,
  VillageScenery,
} from '@loconet-web-gateway/api'
import { useMemo } from 'react'

import buildingBox from '../../utils/buildingBox'
import lampSpots from '../../utils/lampSpots'
import placeZones, { type ZoneLayout } from '../../utils/placeZones'
import scenerySprites from '../../utils/scenerySprites'
import type { TrackGeometry } from '../../utils/trackPoint'
import type { PlacedSprite } from '../../utils/villageSprites'

export type { ZoneLayout } from '../../utils/placeZones'

export interface VillageLayout {
  zones: ZoneLayout[]
  sprites: PlacedSprite[]
  lamps: { x: number; y: number }[]
}

/**
 * Where everything on the village map goes for these zones and buildings on this track: each zone's stretch, name,
 * building and platform clear of the village's buildings, the gas lamps where zones meet, and the village's scenery
 * wherever it keeps clear of both. Worked out again only when the zones, buildings or track
 * change.
 * @param zones The zones, in order.
 * @param geometry The track's shape.
 * @param labelScale How much larger than usual names are drawn.
 * @param buildings The village's buildings, which stand where they are put.
 * @param scenery The village's trees, lamps and other scenery, left out where a zone's own scenery stands.
 */
export default function useVillageLayout(
  zones: readonly TrainZone[],
  geometry: TrackGeometry,
  labelScale: number,
  buildings: readonly VillageBuilding[],
  scenery: readonly VillageScenery[]
): VillageLayout {
  return useMemo(() => {
    const placed = placeZones(
      zones,
      geometry,
      labelScale,
      buildings.map(buildingBox)
    )
    return {
      zones: placed.zones,
      sprites: scenerySprites(scenery, placed.taken),
      lamps: lampSpots(
        placed.zones.map(({ span }) => span.start),
        geometry
      ),
    }
  }, [zones, geometry, labelScale, buildings, scenery])
}
