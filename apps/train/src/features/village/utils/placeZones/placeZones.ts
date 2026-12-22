/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainZone } from '@loconet-web-gateway/api'

import numberedZones from '../../../../utils/numberedZones'
import buildingFor, { type BuildingKind } from '../buildingFor'
import labelSize, { type LabelSize } from '../labelSize'
import type { MapBox } from '../mapBox'
import signRoom, { growPoint, MOST_SIGN_BOOST } from '../signRoom'
import type { TrackGeometry } from '../trackPoint'
import zoneScenery, { type ZoneScenery } from '../zoneScenery'
import zoneSpan, { type ZoneSpan } from '../zoneSpan'

export interface ZoneLayout {
  zone: TrainZone
  number: number
  kind: BuildingKind
  span: ZoneSpan
  label: LabelSize
  scenery: ZoneScenery
  room: number
}

export interface PlacedZones {
  zones: ZoneLayout[]
  taken: MapBox[]
}

/**
 * Where each zone's stretch, name, building and platform go, stations first so they get the best spots, clear of
 * what already stands, and how large each station board may grow before it lands on another.
 * @param zones The zones, in order.
 * @param geometry The track's shape.
 * @param labelScale How much larger than usual names are drawn.
 * @param standing What already stands, such as the village's buildings.
 * @returns The zones in order, and everything that now takes room: what stood, and the zones' scenery.
 */
export default function placeZones(
  zones: readonly TrainZone[],
  geometry: TrackGeometry,
  labelScale: number,
  standing: readonly MapBox[]
): PlacedZones {
  const taken: MapBox[] = [...standing]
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
    return { zone, number, kind, span, label, scenery, room: MOST_SIGN_BOOST }
  })
  const stations = placed.filter(({ zone }) => zone.station)
  const rooms = signRoom(
    stations.map(({ label, scenery }) => ({
      box: {
        ...scenery.plaque,
        halfWidth: label.width / 2,
        halfHeight: label.height / 2,
      },
      grow: growPoint(scenery.grow),
    }))
  )
  const roomed = placed.map((layout) => {
    const at = stations.indexOf(layout)
    return at < 0 ? layout : { ...layout, room: rooms[at] }
  })
  return { zones: roomed.sort((a, b) => a.number - b.number), taken }
}
