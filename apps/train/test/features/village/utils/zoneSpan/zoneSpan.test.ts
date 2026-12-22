/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import { DEFAULT_TRACK_GEOMETRY } from '../../../../../src/features/track/utils/trackGeometry'
import zoneSpan from '../../../../../src/features/village/utils/zoneSpan'

const zones = (...stations: number[]) =>
  Array.from({ length: 8 }, (_, index) => ({
    station: stations.includes(index + 1),
  }))

const [, secondSite] = DEFAULT_TRACK_GEOMETRY.stations

describe('zoneSpan', () => {
  it('puts the two stations where the real layout has them', () => {
    expect(zoneSpan(2, zones(2, 4), DEFAULT_TRACK_GEOMETRY).center).toBeCloseTo(
      0
    )
    expect(zoneSpan(4, zones(2, 4), DEFAULT_TRACK_GEOMETRY).center).toBeCloseTo(
      secondSite
    )
  })
  it('shares out the loop so the zones follow on without gaps', () => {
    const all = zones(2, 4)
    let total = 0
    for (let zone = 1; zone <= 8; zone++) {
      const span = zoneSpan(zone, all, DEFAULT_TRACK_GEOMETRY)
      const next = zoneSpan((zone % 8) + 1, all, DEFAULT_TRACK_GEOMETRY)
      expect(next.start).toBeCloseTo(span.end % 1)
      total += span.end - span.start
    }
    expect(total).toBeCloseTo(1)
  })
  it('shares evenly when the stations would make some zones far longer', () => {
    const span = zoneSpan(3, zones(2, 7), DEFAULT_TRACK_GEOMETRY)
    expect(span.end - span.start).toBeCloseTo(1 / 8)
  })
  it('shares evenly round the first station when there is only one', () => {
    const span = zoneSpan(5, zones(5), DEFAULT_TRACK_GEOMETRY)
    expect(span.center).toBeCloseTo(0)
    expect(span.end - span.start).toBeCloseTo(1 / 8)
  })
  it('uses where the zones were learned to lie', () => {
    const geometry = {
      ...DEFAULT_TRACK_GEOMETRY,
      zones: [
        { sensor: 4, start: 9000 },
        { sensor: 9, start: 2500 },
      ],
    }
    const learned = [
      { station: true, sensor: 4 },
      { station: false, sensor: 9 },
    ]
    const first = zoneSpan(1, learned, geometry)
    expect(first.start).toBeCloseTo(0.9)
    expect(first.end).toBeCloseTo(1.25)
    expect(first.center).toBeCloseTo(0.075)
    expect(zoneSpan(2, learned, geometry).end).toBeCloseTo(0.9)
  })
  it('guesses when a zone was not learned', () => {
    const geometry = {
      ...DEFAULT_TRACK_GEOMETRY,
      zones: [{ sensor: 2, start: 9000 }],
    }
    const some = zones(2, 4).map((zone, index) => ({
      ...zone,
      sensor: index + 1,
    }))
    expect(zoneSpan(3, some, geometry)).toEqual(
      zoneSpan(3, some, DEFAULT_TRACK_GEOMETRY)
    )
  })
  it('gives one zone the whole loop', () => {
    const span = zoneSpan(1, [{ station: false }], DEFAULT_TRACK_GEOMETRY)
    expect(span.end - span.start).toBe(1)
  })
})
