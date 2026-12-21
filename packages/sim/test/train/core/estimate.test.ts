/* SPDX-License-Identifier: GPL-3.0-or-later */

import { describe, expect, it } from 'vitest'

import { estimatePlan } from '../../../src/train/core/index.ts'
import { trainAt } from './trainAt.ts'

const timed = (average: number) =>
  Array.from({ length: 8 }, () => ({
    entered_ms: 0,
    last_ms: average,
    average_ms: average,
  }))

function boardingAt2(laps: number) {
  const train = trainAt(2)
  train.mode = 'timetable'
  train.state = 'boarding'
  train.deadline_ms = 10_000
  train.zone_stats = timed(5000)
  train.plan = [
    { from: 2, to: 4, direction: 'forward', pace: 'regular', laps, dwell_s: 0 },
  ]
  return train
}

describe('estimatePlan', () => {
  it('is unknown until a zone has been timed', () => {
    const train = boardingAt2(0)
    train.zone_stats = timed(0).map((stats) => ({ ...stats, average_ms: null }))
    expect(estimatePlan(train, 0)[0]).toEqual({
      departs_in_ms: 10_000,
      arrives_in_ms: null,
    })
  })

  it('adds the zones, the approach and the stop delay', () => {
    const [times] = estimatePlan(boardingAt2(0), 0)
    expect(times).toEqual({
      departs_in_ms: 10_000,
      arrives_in_ms: 10_000 + 5000 + Math.trunc((5000 * 40) / 15) + 2000,
    })
  })

  it('includes a whole lap of zones for each extra lap', () => {
    const plain = estimatePlan(boardingAt2(0), 0)[0].arrives_in_ms as number
    const lap = estimatePlan(boardingAt2(1), 0)[0].arrives_in_ms as number
    expect(lap - plain).toBe(8 * 5000)
  })

  it('uses the mean of the timed zones for one not timed', () => {
    const train = boardingAt2(0)
    train.zone_stats[1].average_ms = null
    train.zone_stats[2].average_ms = 12_000
    const mean = Math.trunc((5000 * 6 + 12_000) / 7)
    expect(estimatePlan(train, 0)[0].arrives_in_ms).toBe(
      10_000 + mean + Math.trunc((12_000 * 40) / 15) + 2000
    )
  })
})
