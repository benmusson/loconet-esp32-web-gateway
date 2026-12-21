/* SPDX-License-Identifier: GPL-3.0-or-later */
import trackPoint, { type TrackGeometry, trackLength } from '../trackPoint'
import type { PathPoint } from '../trainPath'

export interface CarPlacement {
  behind: number
  turns: boolean
}

const turnedNear = (angle: number, previous: number | null) => {
  if (previous === null) return angle
  return angle + 360 * Math.round((previous - angle) / 360)
}

const place = (x: number, y: number, angle: number | null) =>
  angle === null
    ? `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`
    : `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${angle.toFixed(1)}deg)`

/**
 * Keyframes that move one car of the train along a path, as CSS transforms in map units: the car
 * `behind` units back along the track from the front of the train, turned to follow the track
 * unless it is steam, which only drifts along. Angles never jump a full turn between frames.
 * @param path Where the front of the train is over time.
 * @param car How far behind the front the car is, and whether it turns with the track.
 * @param geometry The track's shape.
 */
export default function carKeyframes(
  path: PathPoint[],
  { behind, turns }: CarPlacement,
  geometry: TrackGeometry
): Keyframe[] {
  const length = trackLength(geometry)
  const duration = path[path.length - 1]?.ms ?? 0
  let angle: number | null = null
  return path.map(({ ms, fraction }) => {
    const point = trackPoint(fraction - behind / length, geometry)
    angle = turns ? turnedNear(point.angle, angle) : null
    return {
      offset: duration > 0 ? ms / duration : 0,
      transform: place(point.x, point.y, angle),
    }
  })
}
