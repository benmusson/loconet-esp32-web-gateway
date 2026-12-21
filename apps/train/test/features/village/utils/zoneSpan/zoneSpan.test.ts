/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import { VILLAGE_TRACK } from '../../../../../src/features/village/utils/trackPoint'
import zoneSpan from '../../../../../src/features/village/utils/zoneSpan'

const zones = (...stations: number[]) =>
  Array.from({ length: 8 }, (_, index) => ({
    station: stations.includes(index + 1),
  }))

const [, secondSite] = VILLAGE_TRACK.stations

describe('zoneSpan', () => {
  it('puts the two stations where the real layout has them', () => {
    expect(zoneSpan(2, zones(2, 4), VILLAGE_TRACK).center).toBeCloseTo(0)
    expect(zoneSpan(4, zones(2, 4), VILLAGE_TRACK).center).toBeCloseTo(
      secondSite
    )
  })
  it('shares out the loop so the zones follow on without gaps', () => {
    const all = zones(2, 4)
    let total = 0
    for (let zone = 1; zone <= 8; zone++) {
      const span = zoneSpan(zone, all, VILLAGE_TRACK)
      const next = zoneSpan((zone % 8) + 1, all, VILLAGE_TRACK)
      expect(next.start).toBeCloseTo(span.end % 1)
      total += span.end - span.start
    }
    expect(total).toBeCloseTo(1)
  })
  it('shares evenly when the stations would make some zones far longer', () => {
    const span = zoneSpan(3, zones(2, 7), VILLAGE_TRACK)
    expect(span.end - span.start).toBeCloseTo(1 / 8)
  })
  it('shares evenly round the first station when there is only one', () => {
    const span = zoneSpan(5, zones(5), VILLAGE_TRACK)
    expect(span.center).toBeCloseTo(0)
    expect(span.end - span.start).toBeCloseTo(1 / 8)
  })
  it('gives one zone the whole loop', () => {
    const span = zoneSpan(1, [{ station: false }], VILLAGE_TRACK)
    expect(span.end - span.start).toBe(1)
  })
})
