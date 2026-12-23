/* SPDX-License-Identifier: GPL-3.0-or-later */
import { DEFAULT_TRACK, type VillageTrack } from '@loconet-web-gateway/api'

import {
  closedLengths,
  type MapPoint,
  resampleClosed,
} from '../../../../utils/geometry'
import type { TrackGeometry } from '../../../village/utils/trackPoint'
import {
  HORIZON,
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
const SECOND_STATION_JOINT = 2

const degrees = (radians: number) => (radians * 180) / Math.PI

function shape(track: VillageTrack): Shape {
  const path = trackPath(track)
  const lengths = closedLengths(path.points)
  const length = lengths[path.points.length]
  return {
    points: resampleClosed(path.points, SAMPLES),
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
