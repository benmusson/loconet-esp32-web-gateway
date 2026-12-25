/* SPDX-License-Identifier: GPL-3.0-or-later */
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import refinedStarts from '../../../../../src/features/track/utils/refinedStarts'

const zones = trainConfig().zones.slice(0, 2)
const learned = [
  { sensor: zones[0].sensor, start: 0 },
  { sensor: zones[1].sensor, start: 5000 },
]
const timed = (first: number | null, second: number | null) => [
  { entered_ms: null, last_ms: null, average_ms: first },
  { entered_ms: null, last_ms: null, average_ms: second },
]

describe('refinedStarts', () => {
  it('moves the zones a quarter of the way towards their crossing times', () => {
    expect(refinedStarts(learned, zones, timed(30_000, 10_000))).toEqual([
      { sensor: zones[0].sensor, start: 0 },
      { sensor: zones[1].sensor, start: 5625 },
    ])
  })
  it('keeps the learned starts until every zone is timed', () => {
    expect(refinedStarts(learned, zones, timed(30_000, null))).toEqual(learned)
  })
  it('keeps the learned starts when the zones are not the ones learned', () => {
    expect(refinedStarts(learned.slice(0, 1), zones, timed(1, 1))).toEqual(
      learned.slice(0, 1)
    )
  })
})
