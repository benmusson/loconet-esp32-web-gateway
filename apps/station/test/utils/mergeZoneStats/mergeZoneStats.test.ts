import { describe, expect, it } from 'vitest'
import mergeZoneStats from '../../../src/utils/mergeZoneStats'

const page = [
  { zone: 1, visits: 2, lastAt: 100, lastGap: 4_000, averageGap: 5_000 },
  { zone: 2, visits: 0, lastAt: null, lastGap: null, averageGap: null },
]

describe('mergeZoneStats', () => {
  it('prefers the gateway figures', () => {
    const merged = mergeZoneStats(page, [
      { entered_ms: 900, last_trip_ms: 6_000, average_trip_ms: 5_500 },
      { entered_ms: null, last_trip_ms: null, average_trip_ms: 7_000 },
    ])
    expect(merged[0]).toEqual({
      zone: 1,
      visits: 2,
      lastAt: 900,
      lastGap: 6_000,
      averageGap: 5_500,
    })
    expect(merged[1].averageGap).toBe(7_000)
  })
  it('keeps the page figures without gateway ones', () => {
    expect(mergeZoneStats(page, undefined)).toEqual(page)
  })
})
