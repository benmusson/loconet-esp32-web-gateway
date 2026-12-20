import { describe, expect, it } from 'vitest'
import zoneStats from '../../../src/utils/zoneStats'

describe('zoneStats', () => {
  it('gives each zone its last visit and the average time to reach it', () => {
    const stats = zoneStats(
      [
        { zone: 1, at: 1_000, gap: null },
        { zone: 2, at: 5_000, gap: 4_000 },
        { zone: 1, at: 9_000, gap: 4_000 },
        { zone: 2, at: 15_000, gap: 6_000 },
      ],
      3
    )
    expect(stats[1]).toEqual({
      zone: 2,
      visits: 2,
      lastAt: 15_000,
      lastGap: 6_000,
      averageGap: 5_000,
    })
    expect(stats[0].averageGap).toBe(4_000)
    expect(stats[2]).toEqual({
      zone: 3,
      visits: 0,
      lastAt: null,
      lastGap: null,
      averageGap: null,
    })
  })
})
