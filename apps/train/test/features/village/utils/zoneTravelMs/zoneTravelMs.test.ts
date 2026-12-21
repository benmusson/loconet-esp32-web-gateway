/* SPDX-License-Identifier: GPL-3.0-or-later */
import { train, trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import zoneTravelMs from '../../../../../src/features/village/utils/zoneTravelMs'

const config = trainConfig()
const timed = [
  { entered_ms: null, last_ms: 5_000, average_ms: 6_000 },
  { entered_ms: null, last_ms: 4_000, average_ms: null },
]

describe('zoneTravelMs', () => {
  it('uses the average crossing at regular speed', () => {
    expect(zoneTravelMs(train({ speed: 40, zones: timed }), 1, config)).toBe(
      6_000
    )
  })
  it('falls back to the last crossing', () => {
    expect(zoneTravelMs(train({ speed: 40, zones: timed }), 2, config)).toBe(
      4_000
    )
  })
  it('scales to the speed', () => {
    expect(zoneTravelMs(train({ speed: 20, zones: timed }), 1, config)).toBe(
      12_000
    )
    expect(zoneTravelMs(train({ speed: 0, zones: timed }), 1, config)).toBe(
      6_000
    )
  })
  it('starts at a quarter of the zone timeout', () => {
    expect(zoneTravelMs(train({ speed: 40 }), 3, config)).toBe(7_500)
  })
})
