/* SPDX-License-Identifier: GPL-3.0-or-later */
import clearOfTrack from '../clearOfTrack'
import { type MapBox, overlaps, reach } from '../mapBox'
import onGround from '../onGround'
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
  taken: MapBox[]
}

interface Direction {
  x: number
  y: number
}

const TRACK_CLEAR = 11
const RAIL_MARGIN = 9
const PLATFORM_DISTANCE = 16
const PLATFORM_CLEAR = 24
const GAP = 3
const ARRIVAL_CLEAR = 16
const MARGIN = 14
const PUSHES = [0, 8, 16, 26, 38, 52]
const BUILDING = { halfWidth: 17, halfHeight: 19, rise: 5 }
const ARRIVAL = { halfWidth: 33, halfHeight: 11 }
const PLATFORM_BOX = { halfWidth: 21, halfHeight: 21 }

const at = (point: Direction, direction: Direction, distance: number) => ({
  x: point.x + direction.x * distance,
  y: point.y + direction.y * distance,
})

const clamp = (value: number, low: number, high: number) =>
  Math.min(high, Math.max(low, value))

function layOut(
  point: Direction,
  direction: Direction,
  { label, station }: ZoneSceneryInput,
  push: number
): MapBox[] {
  const plaqueBox = { halfWidth: label.width / 2, halfHeight: label.height / 2 }
  const clear = (station ? PLATFORM_CLEAR : TRACK_CLEAR) + push
  const plaque = at(point, direction, clear + reach(plaqueBox, direction))
  const building = at(
    plaque,
    direction,
    reach(plaqueBox, direction) + GAP + reach(BUILDING, direction)
  )
  const platform = at(point, direction, PLATFORM_DISTANCE)
  return [
    { ...plaque, ...plaqueBox },
    { ...building, ...BUILDING },
    ...(station ? [{ ...platform, ...PLATFORM_BOX }] : []),
  ]
}

function penalty(
  [plaque, building, platform]: MapBox[],
  geometry: TrackGeometry,
  taken: readonly MapBox[]
): number {
  const own = platform ? [plaque, building, platform] : [plaque, building]
  const crowded = own.some((box) => taken.some((other) => overlaps(box, other)))
  return (
    (crowded ? 8 : 0) +
    (clearOfTrack(plaque, geometry, RAIL_MARGIN) ? 0 : 4) +
    (clearOfTrack(building, geometry, RAIL_MARGIN) ? 0 : 2) +
    (onGround(building, geometry, MARGIN) ? 0 : 1)
  )
}

/**
 * Where a zone's nameplate, building, platform and arrival sign go, beside the middle of its
 * stretch of track: the plate just clear of the rails (past the platform at a station) and the
 * building just beyond it, outside the loop if they fit there, inside otherwise, moved further
 * out until they keep off the rails and out of the way of what is already placed (or as near to
 * that as the room allows). The arrival sign pops up across the track from the platform, never
 * past the edge. Also the boxes they take up, so the rest of the village can make room.
 * @param input The middle of the zone's stretch, the size of its nameplate, and whether it is a
 * station.
 * @param geometry The track's shape.
 * @param taken What other zones have taken already.
 */
export default function zoneScenery(
  input: ZoneSceneryInput,
  geometry: TrackGeometry,
  taken: readonly MapBox[] = []
): ZoneScenery {
  const point = trackPoint(input.center, geometry)
  const radians = ((point.angle + 90) * Math.PI) / 180
  const outward = { x: Math.cos(radians), y: Math.sin(radians) }
  const inward = { x: -outward.x, y: -outward.y }
  const tries = [outward, inward].flatMap((direction, side) =>
    PUSHES.map((push) => ({
      side,
      direction,
      boxes: layOut(point, direction, input, push),
    }))
  )
  const scored = tries.map((attempt) => ({
    ...attempt,
    penalty: penalty(attempt.boxes, geometry, taken),
  }))
  const chosen = scored.reduce((best, attempt) =>
    attempt.penalty < best.penalty ? attempt : best
  )
  const [plaque, building] = chosen.boxes
  const platform = at(point, chosen.direction, PLATFORM_DISTANCE)
  const across = { x: -chosen.direction.x, y: -chosen.direction.y }
  const sign = at(point, across, ARRIVAL_CLEAR + reach(ARRIVAL, across))
  const arrival = {
    x: clamp(sign.x, ARRIVAL.halfWidth, geometry.width - ARRIVAL.halfWidth),
    y: clamp(sign.y, ARRIVAL.halfHeight, geometry.height - ARRIVAL.halfHeight),
  }
  return {
    building: { x: building.x, y: building.y + BUILDING.rise },
    plaque: { x: plaque.x, y: plaque.y },
    platform: { ...platform, angle: point.angle + chosen.side * 180 },
    arrival,
    taken: chosen.boxes,
  }
}
