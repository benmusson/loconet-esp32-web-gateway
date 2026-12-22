/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainZone, VillageBuilding } from '@loconet-web-gateway/api'
import { useMemo } from 'react'

import buildingBox from '../../utils/buildingBox'
import isHouse from '../../utils/isHouse'
import lampSpots from '../../utils/lampSpots'
import placeZones, { type ZoneLayout } from '../../utils/placeZones'
import type { TrackGeometry } from '../../utils/trackPoint'
import villageSprites, { type PlacedSprite } from '../../utils/villageSprites'

export type { ZoneLayout } from '../../utils/placeZones'

export interface VillageLayout {
  zones: ZoneLayout[]
  sprites: PlacedSprite[]
  lamps: { x: number; y: number }[]
}

/**
 * Where everything on the village map goes for these zones and buildings on this track: each zone's stretch, name,
 * building and platform clear of the village's buildings, the gas lamps where zones meet, and the trees, lamps and
 * carriages of the plan wherever they keep clear of both. Worked out again only when the zones, buildings or track
 * change.
 * @param zones The zones, in order.
 * @param geometry The track's shape.
 * @param labelScale How much larger than usual names are drawn.
 * @param buildings The village's buildings, which stand where they are put.
 */
export default function useVillageLayout(
  zones: readonly TrainZone[],
  geometry: TrackGeometry,
  labelScale: number,
  buildings: readonly VillageBuilding[]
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
      sprites: villageSprites(geometry, placed.taken).filter(
        ({ kind }) => !isHouse(kind)
      ),
      lamps: lampSpots(
        placed.zones.map(({ span }) => span.start),
        geometry
      ),
    }
  }, [zones, geometry, labelScale, buildings])
}
