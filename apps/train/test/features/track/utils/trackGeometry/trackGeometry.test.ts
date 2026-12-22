/* SPDX-License-Identifier: GPL-3.0-or-later */
import { DEFAULT_TRACK, type VillageTrack } from '@loconet-web-gateway/api'
import { describe, expect, it } from 'vitest'

import trackGeometry, {
  DEFAULT_TRACK_GEOMETRY,
} from '../../../../../src/features/track/utils/trackGeometry'
import smoothLoop from '../../../../../src/features/village/utils/smoothLoop'
import trackPoint from '../../../../../src/features/village/utils/trackPoint'
import {
  STATION_WAYPOINTS,
  TRACK_WAYPOINTS,
} from '../../../../../src/features/village/utils/villagePlan'

const flat = { kind: 'straight' as const, length: 0, radius: 0, turn: 0 }
const rest = { x: 0, y: 0, heading: 0, start_handle: 0, end_handle: 0 }

const square: VillageTrack = {
  start: { x: 300, y: 100, heading: 0 },
  segments: [
    { ...flat, ...rest, length: 100 },
    { ...flat, ...rest, kind: 'curve', radius: 50, turn: -180 },
    { ...flat, ...rest, length: 100 },
  ],
  zones: [],
}

describe('trackGeometry', () => {
  it('draws the default loop where the bay window loop always ran', () => {
    const before = smoothLoop(TRACK_WAYPOINTS, 1_200)
    expect(DEFAULT_TRACK_GEOMETRY.length).toBeCloseTo(before.length, -1)
    for (let step = 0; step < 200; step++) {
      const fraction = step / 200
      const now = trackPoint(fraction, DEFAULT_TRACK_GEOMETRY)
      const index = Math.round(fraction * 1_200) % 1_200
      const then = before.points[index]
      expect(Math.hypot(now.x - then.x, now.y - then.y)).toBeLessThan(0.6)
    }
  })
  it('keeps the stations where they were', () => {
    const before = smoothLoop(TRACK_WAYPOINTS, 1_200)
    const [first, second] = STATION_WAYPOINTS
    expect(DEFAULT_TRACK_GEOMETRY.stations[0]).toBe(before.marks[first])
    expect(DEFAULT_TRACK_GEOMETRY.stations[1]).toBeCloseTo(
      before.marks[second],
      3
    )
  })
  it('marks every joint of the default loop', () => {
    expect(DEFAULT_TRACK_GEOMETRY.marks).toHaveLength(
      DEFAULT_TRACK.segments.length
    )
    expect(DEFAULT_TRACK_GEOMETRY.marks[0]).toBe(0)
  })
  it('lays straights and curves and closes the gap they leave', () => {
    const geometry = trackGeometry(square)
    const half = Math.PI * 50
    const closing = 100
    expect(geometry.length).toBeGreaterThan(200 + half + closing - 1)
    expect(geometry.marks).toHaveLength(4)
    const end = trackPoint(geometry.marks[1], geometry)
    expect(end.x).toBeCloseTo(400, 0)
    expect(end.y).toBeCloseTo(100, 0)
    const turned = trackPoint(geometry.marks[2], geometry)
    expect(turned.x).toBeCloseTo(400, 0)
    expect(turned.y).toBeCloseTo(200, 0)
  })
  it('carries the learned zones', () => {
    const zones = [{ sensor: 3, start: 120 }]
    expect(trackGeometry({ ...DEFAULT_TRACK, zones }).zones).toEqual(zones)
  })
})
