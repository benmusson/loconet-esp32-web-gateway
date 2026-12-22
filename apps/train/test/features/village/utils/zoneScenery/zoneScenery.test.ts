/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import { DEFAULT_TRACK_GEOMETRY } from '../../../../../src/features/track/utils/trackGeometry'
import clearOfTrack from '../../../../../src/features/village/utils/clearOfTrack'
import { overlaps } from '../../../../../src/features/village/utils/mapBox'
import trackPoint from '../../../../../src/features/village/utils/trackPoint'
import zoneScenery from '../../../../../src/features/village/utils/zoneScenery'

const label = { width: 80, height: 15 }
const sign = { width: 100, height: 30 }

describe('zoneScenery', () => {
  it('lays a station out in front of the front straight as one group', () => {
    const { platform, plaque, building } = zoneScenery(
      { center: 0, label: sign, station: true },
      DEFAULT_TRACK_GEOMETRY
    )
    expect(platform.y).toBeGreaterThan(170)
    expect(platform.x).toBeCloseTo(378)
    expect(platform.angle).toBeCloseTo(0)
    expect(building.x).toBeCloseTo(378)
    expect(building.y - 4 - 17).toBeGreaterThan(platform.y)
    expect(building.y).toBeLessThan(platform.y + 45)
    expect(plaque.y).toBeGreaterThan(platform.y)
    expect(Math.abs(plaque.x - building.x)).toBeCloseTo(22 + 50 + 4)
  })
  it('puts the board behind the house when there is no room beside it', () => {
    const blocked = [
      { x: 300, y: 205, halfWidth: 20, halfHeight: 20 },
      { x: 456, y: 205, halfWidth: 20, halfHeight: 20 },
    ]
    const { plaque, building } = zoneScenery(
      { center: 0, label: sign, station: true },
      DEFAULT_TRACK_GEOMETRY,
      blocked
    )
    expect(plaque.x).toBeCloseTo(building.x)
    expect(plaque.y).toBeGreaterThan(building.y)
  })
  it('pops the arrival sign up across the track from the platform', () => {
    const { arrival } = zoneScenery(
      { center: 0, label: sign, station: true },
      DEFAULT_TRACK_GEOMETRY
    )
    expect(arrival.y).toBeLessThan(170)
  })
  it('keeps nameplates and buildings off the rails all the way round', () => {
    for (let step = 0; step < 24; step++) {
      const { taken } = zoneScenery(
        { center: step / 24, label, station: false },
        DEFAULT_TRACK_GEOMETRY
      )
      const [plaque, building] = taken
      expect(clearOfTrack(plaque, DEFAULT_TRACK_GEOMETRY, 8)).toBe(true)
      expect(clearOfTrack(building, DEFAULT_TRACK_GEOMETRY, 8)).toBe(true)
    }
  })
  it('makes way for what is already placed', () => {
    const first = zoneScenery(
      { center: 0, label: sign, station: true },
      DEFAULT_TRACK_GEOMETRY
    )
    const second = zoneScenery(
      { center: 0.02, label, station: false },
      DEFAULT_TRACK_GEOMETRY,
      first.taken
    )
    for (const box of second.taken) {
      for (const other of first.taken) expect(overlaps(box, other)).toBe(false)
    }
  })
  it('turns the platform to face the track when it stands inside the loop', () => {
    const back = DEFAULT_TRACK_GEOMETRY.points.findIndex(
      (point) => point.y < 100 && Math.abs(point.x - 160) < 3
    )
    const center = back / DEFAULT_TRACK_GEOMETRY.points.length
    const { platform } = zoneScenery(
      { center, label: sign, station: true },
      DEFAULT_TRACK_GEOMETRY
    )
    const track = trackPoint(center, DEFAULT_TRACK_GEOMETRY)
    const turned = Math.abs(((platform.angle - track.angle + 540) % 360) - 180)
    expect(platform.y > track.y ? turned : 180 - turned).toBeCloseTo(180)
  })
  it('grows a name away from the track and keeps room for the arrival sign', () => {
    const station = zoneScenery(
      { center: 0, label: sign, station: true },
      DEFAULT_TRACK_GEOMETRY
    )
    expect(station.grow).toBe('50% 0%')
    expect(station.keepClear).toHaveLength(1)
    expect(station.keepClear[0].y).toBeLessThan(170)
    const plain = zoneScenery(
      { center: 0.5, label, station: false },
      DEFAULT_TRACK_GEOMETRY
    )
    expect(plain.keepClear).toEqual([])
  })
})
