/* SPDX-License-Identifier: GPL-3.0-or-later */
import { DEFAULT_TRACK, type VillageTrack } from '@loconet-web-gateway/api'

import type { TrackGeometry } from '../../../village/utils/trackPoint'
import {
  HORIZON,
  type MapPoint,
  PLAN_HEIGHT,
  PLAN_WIDTH,
} from '../../../village/utils/villagePlan'
import trackPath from '../trackPath'

interface Shape {
  points: MapPoint[]
  length: number
  marks: number[]
}

const SAMPLES = 1_200
const SECOND_STATION_JOINT = 5

const degrees = (radians: number) => (radians * 180) / Math.PI

function runningLengths(points: MapPoint[]): number[] {
  const lengths = [0]
  for (let index = 1; index <= points.length; index++) {
    const a = points[index - 1]
    const b = points[index % points.length]
    lengths.push(lengths[index - 1] + Math.hypot(b.x - a.x, b.y - a.y))
  }
  return lengths
}

function evenly(dense: MapPoint[], lengths: number[]): MapPoint[] {
  const length = lengths[dense.length]
  const points: MapPoint[] = []
  let segment = 0
  for (let index = 0; index < SAMPLES; index++) {
    const distance = (index / SAMPLES) * length
    while (lengths[segment + 1] < distance) segment++
    const a = dense[segment]
    const b = dense[(segment + 1) % dense.length]
    const share =
      (distance - lengths[segment]) /
      Math.max(1e-9, lengths[segment + 1] - lengths[segment])
    points.push({ x: a.x + (b.x - a.x) * share, y: a.y + (b.y - a.y) * share })
  }
  return points
}

function shape(track: VillageTrack): Shape {
  const path = trackPath(track)
  const lengths = runningLengths(path.points)
  const length = lengths[path.points.length]
  return {
    points: evenly(path.points, lengths),
    length,
    marks: path.joints.map((index) => lengths[index] / length),
  }
}

const DEFAULT_SHAPE = shape(DEFAULT_TRACK)
const SECOND_STATION = DEFAULT_SHAPE.marks[SECOND_STATION_JOINT]

/**
 * The loop as the map draws it: evenly spaced points all the way round from its start with the way the track runs at
 * each, its length, how far round each joint lies and where the zones were learned to lie. The stations sit where the
 * real layout has them on the default loop, at its start and as far round as its second station.
 * @param track The loop.
 */
export default function trackGeometry(track: VillageTrack): TrackGeometry {
  const { points, length, marks } =
    track === DEFAULT_TRACK ? DEFAULT_SHAPE : shape(track)
  const count = points.length
  return {
    width: PLAN_WIDTH,
    height: PLAN_HEIGHT,
    horizon: HORIZON,
    points: points.map((point, index) => {
      const before = points[(index - 1 + count) % count]
      const after = points[(index + 1) % count]
      const angle = degrees(Math.atan2(after.y - before.y, after.x - before.x))
      return { ...point, angle }
    }),
    length,
    stations: [0, SECOND_STATION],
    marks,
    zones: track.zones,
  }
}

/** The loop along the bay window that every gateway starts with, drawn as it is seen from the room. */
export const DEFAULT_TRACK_GEOMETRY = trackGeometry(DEFAULT_TRACK)
