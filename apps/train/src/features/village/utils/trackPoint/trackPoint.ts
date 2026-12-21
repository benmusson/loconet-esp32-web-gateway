/* SPDX-License-Identifier: GPL-3.0-or-later */
import smoothLoop from '../smoothLoop'
import {
  HORIZON,
  PLAN_HEIGHT,
  PLAN_WIDTH,
  STATION_WAYPOINTS,
  TRACK_WAYPOINTS,
} from '../villagePlan'

export interface TrackPoint {
  x: number
  y: number
  angle: number
}

export interface TrackGeometry {
  width: number
  height: number
  horizon: number
  points: TrackPoint[]
  length: number
  stations: [number, number]
}

const SAMPLES = 1_200

const degrees = (radians: number) => (radians * 180) / Math.PI

function buildTrack(): TrackGeometry {
  const loop = smoothLoop(TRACK_WAYPOINTS, SAMPLES)
  const count = loop.points.length
  const points = loop.points.map((point, index) => {
    const before = loop.points[(index - 1 + count) % count]
    const after = loop.points[(index + 1) % count]
    const angle = degrees(Math.atan2(after.y - before.y, after.x - before.x))
    return { ...point, angle }
  })
  const [first, second] = STATION_WAYPOINTS
  return {
    width: PLAN_WIDTH,
    height: PLAN_HEIGHT,
    horizon: HORIZON,
    points,
    length: loop.length,
    stations: [loop.marks[first], loop.marks[second]],
  }
}

/** The loop along the bay window, drawn as it is seen from the room. */
export const VILLAGE_TRACK: TrackGeometry = buildTrack()

/**
 * The length of the track all the way round, in drawing units.
 * @param geometry The track's shape.
 */
export function trackLength(geometry: TrackGeometry): number {
  return geometry.length
}

const turnBetween = (from: number, to: number) =>
  ((((to - from) % 360) + 540) % 360) - 180

/**
 * A point on the track at a fraction of the way round, with the direction of travel in degrees.
 * Going forward the train runs counter-clockwise seen from above: left to right along the front
 * past both stations, then right to left along the back. The loop starts at the first station.
 * @param fraction 0 to 1; values outside wrap around.
 * @param geometry The track's shape.
 */
export default function trackPoint(
  fraction: number,
  geometry: TrackGeometry
): TrackPoint {
  const { points } = geometry
  const position = (((fraction % 1) + 1) % 1) * points.length
  const index = Math.floor(position) % points.length
  const share = position - Math.floor(position)
  const a = points[index]
  const b = points[(index + 1) % points.length]
  return {
    x: a.x + (b.x - a.x) * share,
    y: a.y + (b.y - a.y) * share,
    angle: a.angle + turnBetween(a.angle, b.angle) * share,
  }
}
