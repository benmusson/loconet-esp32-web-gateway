/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import trackPoint, {
  LANDSCAPE,
  PORTRAIT,
} from '../../../../../src/features/village/utils/trackPoint'
import zoneScenery from '../../../../../src/features/village/utils/zoneScenery'
import zoneSpan from '../../../../../src/features/village/utils/zoneSpan'

describe('zoneScenery', () => {
  it('puts the building outside the loop, beside the zone', () => {
    const { building } = zoneScenery(1, 8, LANDSCAPE)
    const track = trackPoint(zoneSpan(1, 8).center, LANDSCAPE)
    expect(building.x).toBeCloseTo(track.x)
    expect(building.y).toBeLessThan(track.y - 40)
  })
  it('hangs the nameplate between building and track on a straight across', () => {
    const { building, plaque } = zoneScenery(1, 8, LANDSCAPE)
    const track = trackPoint(zoneSpan(1, 8).center, LANDSCAPE)
    expect(plaque.y).toBeGreaterThan(building.y)
    expect(plaque.y).toBeLessThan(track.y)
    expect(plaque.hanging).toBe(false)
  })
  it('hangs the nameplate under the building beside an upright straight', () => {
    const { building, plaque } = zoneScenery(2, 8, PORTRAIT)
    expect(plaque.x).toBeCloseTo(building.x)
    expect(plaque.y).toBeGreaterThan(building.y)
    expect(plaque.hanging).toBe(true)
  })
  it('hangs the arrival sign beside the building, away from its nameplate', () => {
    for (const geometry of [LANDSCAPE, PORTRAIT]) {
      for (let zone = 1; zone <= 8; zone++) {
        const { building, plaque, arrival } = zoneScenery(zone, 8, geometry)
        expect(Math.abs(arrival.x - building.x)).toBeLessThan(40)
        expect(arrival.x).toBeGreaterThanOrEqual(36)
        expect(arrival.x).toBeLessThanOrEqual(geometry.width - 36)
        expect(Math.sign(arrival.y - building.y)).not.toBe(
          Math.sign(plaque.y - building.y)
        )
        expect(arrival.y).toBeGreaterThanOrEqual(14)
        expect(arrival.y).toBeLessThanOrEqual(geometry.height - 14)
      }
    }
  })
  it('keeps every building inside the drawing', () => {
    for (const geometry of [LANDSCAPE, PORTRAIT]) {
      for (let zone = 1; zone <= 8; zone++) {
        const { building } = zoneScenery(zone, 8, geometry)
        expect(building.x).toBeGreaterThan(16)
        expect(building.x).toBeLessThan(geometry.width - 16)
        expect(building.y).toBeGreaterThan(16)
        expect(building.y).toBeLessThan(geometry.height - 16)
      }
    }
  })
})
