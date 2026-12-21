/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainZone } from '@loconet-web-gateway/api'
import { useMemo } from 'react'

import numberedZones from '../../../../utils/numberedZones'
import buildingFor, { type BuildingKind } from '../../utils/buildingFor'
import labelSize, { type LabelSize } from '../../utils/labelSize'
import lampSpots from '../../utils/lampSpots'
import type { MapBox } from '../../utils/mapBox'
import type { TrackGeometry } from '../../utils/trackPoint'
import villageSprites, { type PlacedSprite } from '../../utils/villageSprites'
import zoneScenery, { type ZoneScenery } from '../../utils/zoneScenery'
import zoneSpan, { type ZoneSpan } from '../../utils/zoneSpan'

export interface ZoneLayout {
  zone: TrainZone
  number: number
  kind: BuildingKind
  span: ZoneSpan
  label: LabelSize
  scenery: ZoneScenery
}

export interface VillageLayout {
  zones: ZoneLayout[]
  sprites: PlacedSprite[]
  lamps: { x: number; y: number }[]
}

/**
 * Where everything on the village map goes for these zones on this track: each zone's stretch,
 * name, building and platform (stations first, so they get the best spots), the gas lamps where zones meet, and the rest of the village around
 * them. Worked out again only when the zones or the track change.
 * @param zones The zones, in order.
 * @param geometry The track's shape.
 * @param labelScale How much larger than usual names are drawn.
 */
export default function useVillageLayout(
  zones: readonly TrainZone[],
  geometry: TrackGeometry,
  labelScale: number
): VillageLayout {
  return useMemo(() => {
    const taken: MapBox[] = []
    const kept: MapBox[] = []
    const placeFirst = [...numberedZones(zones)].sort(
      (a, b) => Number(b.zone.station) - Number(a.zone.station)
    )
    const placed = placeFirst.map(({ zone, number }) => {
      const span = zoneSpan(number, zones, geometry)
      const label = labelSize(zone.name, zone.station, labelScale)
      const scenery = zoneScenery(
        { center: span.center, label, station: zone.station },
        geometry,
        [...taken, ...kept]
      )
      taken.push(...scenery.taken)
      kept.push(...scenery.keepClear)
      const kind = buildingFor(zone.name, number, zone.station)
      return { zone, number, kind, span, label, scenery }
    })
    const laid = placed.sort((a, b) => a.number - b.number)
    return {
      zones: laid,
      sprites: villageSprites(geometry, taken),
      lamps: lampSpots(
        laid.map(({ span }) => span.start),
        geometry
      ),
    }
  }, [zones, geometry, labelScale])
}
