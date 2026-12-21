/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import clearOfTrack from '../../../../../src/features/village/utils/clearOfTrack'
import { overlaps } from '../../../../../src/features/village/utils/mapBox'
import trackPoint, {
  VILLAGE_TRACK,
} from '../../../../../src/features/village/utils/trackPoint'
import zoneScenery from '../../../../../src/features/village/utils/zoneScenery'

const label = { width: 80, height: 15 }
const sign = { width: 100, height: 30 }

describe('zoneScenery', () => {
  it('puts a station in front of the front straight: platform, sign, then building', () => {
    const { platform, plaque, building } = zoneScenery(
      { center: 0, label: sign, station: true },
      VILLAGE_TRACK
    )
    expect(platform.y).toBeGreaterThan(170)
    expect(plaque.y).toBeGreaterThan(platform.y)
    expect(building.y).toBeGreaterThan(plaque.y)
    expect(plaque.x).toBeCloseTo(378)
    expect(platform.angle).toBeCloseTo(0)
  })
  it('pops the arrival sign up across the track from the platform', () => {
    const { arrival } = zoneScenery(
      { center: 0, label: sign, station: true },
      VILLAGE_TRACK
    )
    expect(arrival.y).toBeLessThan(170)
  })
  it('keeps nameplates and buildings off the rails all the way round', () => {
    for (let step = 0; step < 24; step++) {
      const { taken } = zoneScenery(
        { center: step / 24, label, station: false },
        VILLAGE_TRACK
      )
      const [plaque, building] = taken
      expect(clearOfTrack(plaque, VILLAGE_TRACK, 8)).toBe(true)
      expect(clearOfTrack(building, VILLAGE_TRACK, 8)).toBe(true)
    }
  })
  it('makes way for what is already placed', () => {
    const first = zoneScenery(
      { center: 0, label: sign, station: true },
      VILLAGE_TRACK
    )
    const second = zoneScenery(
      { center: 0.02, label, station: false },
      VILLAGE_TRACK,
      first.taken
    )
    for (const box of second.taken) {
      for (const other of first.taken) expect(overlaps(box, other)).toBe(false)
    }
  })
  it('turns the platform to face the track when it stands inside the loop', () => {
    const back = VILLAGE_TRACK.points.findIndex(
      (point) => point.y < 100 && Math.abs(point.x - 160) < 3
    )
    const center = back / VILLAGE_TRACK.points.length
    const { platform } = zoneScenery(
      { center, label: sign, station: true },
      VILLAGE_TRACK
    )
    const track = trackPoint(center, VILLAGE_TRACK)
    const turned = Math.abs(((platform.angle - track.angle + 540) % 360) - 180)
    expect(platform.y > track.y ? turned : 180 - turned).toBeCloseTo(180)
  })
})
