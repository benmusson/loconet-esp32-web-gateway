/* SPDX-License-Identifier: GPL-3.0-or-later */
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'
import zoneVisits from '../../../../../src/features/train/utils/zoneVisits'

const { zones } = trainConfig()

describe('zoneVisits', () => {
  it('turns hits on zone sensors into visits with the time since the last', () => {
    const visits = zoneVisits(
      [
        { address: 1, at: 1_000 },
        { address: 2, at: 4_000 },
        { address: 3, at: 9_500 },
      ],
      zones
    )
    expect(visits).toEqual([
      { zone: 1, at: 1_000, gap: null },
      { zone: 2, at: 4_000, gap: 3_000 },
      { zone: 3, at: 9_500, gap: 5_500 },
    ])
  })
  it('ignores other sensors and repeated hits in the same zone', () => {
    const visits = zoneVisits(
      [
        { address: 1, at: 1_000 },
        { address: 40, at: 1_500 },
        { address: 1, at: 2_000 },
        { address: 2, at: 5_000 },
      ],
      zones
    )
    expect(visits.map((visit) => visit.zone)).toEqual([1, 2])
    expect(visits[1].gap).toBe(4_000)
  })
})
