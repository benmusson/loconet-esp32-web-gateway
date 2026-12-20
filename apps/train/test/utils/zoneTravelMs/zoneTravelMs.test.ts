import { describe, expect, it } from 'vitest'

import { trainConfig } from '../../../../common/test/fixtures'
import zoneTravelMs from '../../../src/utils/zoneTravelMs'

const config = trainConfig()

describe('zoneTravelMs', () => {
  it('starts at a quarter of the zone timeout', () => {
    expect(zoneTravelMs([], 2, config)).toBe(7_500)
  })
  it('uses how long the train took through that zone', () => {
    const entries = [
      { zone: 2, at: 0 },
      { zone: 3, at: 5_000 },
      { zone: 4, at: 11_000 },
    ]
    expect(zoneTravelMs(entries, 2, config)).toBe(5_000)
    expect(zoneTravelMs(entries, 3, config)).toBe(6_000)
  })
  it('borrows the other zones’ pace for a zone it has not timed', () => {
    const entries = [
      { zone: 2, at: 0 },
      { zone: 3, at: 4_000 },
      { zone: 4, at: 10_000 },
    ]
    expect(zoneTravelMs(entries, 6, config)).toBe(5_000)
  })
  it('leaves out the stop at a station', () => {
    const entries = [
      { zone: 1, at: 0 },
      { zone: 2, at: 26_000 },
    ]
    expect(zoneTravelMs(entries, 1, config)).toBe(6_000)
  })
  it('ignores jumps that skip zones', () => {
    const entries = [
      { zone: 2, at: 0 },
      { zone: 5, at: 1_000 },
    ]
    expect(zoneTravelMs(entries, 2, config)).toBe(7_500)
  })
  it('stays between one second and the timeout', () => {
    expect(
      zoneTravelMs(
        [
          { zone: 2, at: 0 },
          { zone: 3, at: 200 },
        ],
        2,
        config
      )
    ).toBe(1_000)
    expect(
      zoneTravelMs(
        [
          { zone: 2, at: 0 },
          { zone: 3, at: 90_000 },
        ],
        2,
        config
      )
    ).toBe(30_000)
  })
})
