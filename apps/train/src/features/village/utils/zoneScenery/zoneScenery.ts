/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type MapBox, reach } from '../mapBox'
import placementPenalty, { type Placement } from '../placementPenalty'
import plaqueSpot, { along, BUILDING } from '../plaqueSpot'
import stationGroup, { BOARD_SPOTS, STATION_HOUSE } from '../stationGroup'
import trackPoint, { type TrackGeometry } from '../trackPoint'

export interface ZoneSceneryInput {
  center: number
  label: { width: number; height: number }
  station: boolean
}

export interface ZoneScenery {
  building: { x: number; y: number }
  plaque: { x: number; y: number }
  platform: { x: number; y: number; angle: number }
  arrival: { x: number; y: number }
  grow: string
  taken: MapBox[]
  keepClear: MapBox[]
}

const PUSHES = [0, 8, 16, 26, 38, 52]
const STATION_PUSHES = [0, 6, 12, 20]
const ARRIVAL_CLEAR = 16
const ARRIVAL = { halfWidth: 33, halfHeight: 11 }

const LEANING = 0.35

function growFrom({ x, y }: { x: number; y: number }): string {
  if (y > LEANING) return '50% 0%'
  if (y < -LEANING) return '50% 100%'
  return x > 0 ? '0% 50%' : '100% 50%'
}

const clamp = (value: number, low: number, high: number) =>
  Math.min(high, Math.max(low, value))

interface Attempt {
  side: number
  placement: Placement & { platform?: { x: number; y: number } }
}

/**
 * Where a zone's name, building, platform and arrival sign go, beside the middle of its stretch
 * of track, outside the loop if they fit there and inside otherwise. A station is one group: the
 * platform along the rail, the station house right behind it and the running-in board on posts
 * beside the house (or beyond it where there is no room beside). Any other zone gets a nameplate just clear of the rails with its building
 * beyond, moved further out until they keep off the rails and out of the way of what is already
 * placed (or as near to that as the room allows). The arrival sign pops up across the track from
 * the platform, never past the edge. Also where the name grows from when it is shown larger (its
 * edge nearest the track), the boxes they take up, so the rest of the village can make room, and
 * the room the arrival sign needs clear of other names.
 * @param input The middle of the zone's stretch, the size of its name, and whether it is a
 * station.
 * @param geometry The track's shape.
 * @param taken What other zones have taken already.
 */
export default function zoneScenery(
  { center, label, station }: ZoneSceneryInput,
  geometry: TrackGeometry,
  taken: readonly MapBox[] = []
): ZoneScenery {
  const point = trackPoint(center, geometry)
  const radians = (point.angle * Math.PI) / 180
  const forward = { x: Math.cos(radians), y: Math.sin(radians) }
  const outward = { x: -forward.y, y: forward.x }
  const sides = [outward, { x: -outward.x, y: -outward.y }]
  const attempts: Attempt[] = sides.flatMap((direction, side) =>
    station
      ? BOARD_SPOTS.flatMap((spot) =>
          STATION_PUSHES.map((push) => ({
            side,
            placement: stationGroup(point, direction, spot, label, push),
          }))
        )
      : PUSHES.map((push) => ({
          side,
          placement: plaqueSpot(point, direction, label, push),
        }))
  )
  const chosen = attempts
    .map((attempt) => ({
      ...attempt,
      penalty: placementPenalty(attempt.placement, geometry, taken),
    }))
    .reduce((best, attempt) =>
      attempt.penalty < best.penalty ? attempt : best
    )
  const { label: plaque, building, rest } = chosen.placement
  const rise = station ? STATION_HOUSE.rise : BUILDING.rise
  const platform =
    chosen.placement.platform ?? along(point, sides[chosen.side], 15)
  const across = sides[1 - chosen.side]
  const sign = along(point, across, ARRIVAL_CLEAR + reach(ARRIVAL, across))
  const arrival = {
    x: clamp(sign.x, ARRIVAL.halfWidth, geometry.width - ARRIVAL.halfWidth),
    y: clamp(
      sign.y,
      geometry.horizon + ARRIVAL.halfHeight,
      geometry.height - ARRIVAL.halfHeight
    ),
  }
  return {
    building: { x: building.x, y: building.y + rise },
    plaque: { x: plaque.x, y: plaque.y },
    platform: { ...platform, angle: point.angle + chosen.side * 180 },
    arrival,
    grow: growFrom(sides[chosen.side]),
    taken: [plaque, building, ...rest],
    keepClear: station ? [{ ...arrival, ...ARRIVAL }] : [],
  }
}
