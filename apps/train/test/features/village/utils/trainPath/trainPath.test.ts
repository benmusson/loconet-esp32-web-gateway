/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import trainPath from '../../../../../src/features/village/utils/trainPath'

const gliding = (time: number) => Math.min(0.2, 0.1 + time / 20_000)

describe('trainPath', () => {
  it('is null before the train is found', () => {
    expect(
      trainPath({ at: () => null, start: 0, shown: null, direction: 'forward' })
    ).toBeNull()
  })
  it('is one point for a train standing still', () => {
    expect(
      trainPath({ at: () => 0.3, start: 0, shown: 0.3, direction: 'forward' })
    ).toEqual([{ ms: 0, fraction: 0.3 }])
  })
  it('follows the estimate until it comes to rest', () => {
    const path =
      trainPath({ at: gliding, start: 0, shown: null, direction: 'forward' }) ??
      []
    expect(path[0]).toEqual({ ms: 0, fraction: 0.1 })
    expect(path.at(-1)?.fraction).toBeCloseTo(0.2)
    expect(path.at(-1)?.ms).toBeLessThanOrEqual(2_100)
    expect(path.every((point, index) => point.ms === index * 100)).toBe(true)
  })
  it('starts where the train is drawn and catches up', () => {
    const path =
      trainPath({
        at: () => 0.3,
        start: 0,
        shown: 0.25,
        direction: 'forward',
      }) ?? []
    expect(path[0].fraction).toBeCloseTo(0.25)
    expect(path.at(-1)?.fraction).toBeCloseTo(0.3, 4)
    expect(path.length).toBeGreaterThan(5)
  })
  it('stops at the first time the estimate is lost', () => {
    const path = trainPath({
      at: (time) => (time < 250 ? gliding(time) : null),
      start: 0,
      shown: null,
      direction: 'forward',
    })
    expect(path?.map((point) => point.ms)).toEqual([0, 100, 200])
  })
})
