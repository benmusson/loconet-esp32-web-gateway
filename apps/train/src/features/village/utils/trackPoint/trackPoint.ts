/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackZone } from '@loconet-web-gateway/api'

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
  marks: number[]
  zones: TrackZone[]
}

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
