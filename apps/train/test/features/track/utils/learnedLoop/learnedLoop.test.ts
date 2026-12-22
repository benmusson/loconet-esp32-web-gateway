/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainLearn, TrainZone } from '@loconet-web-gateway/api'
import { describe, expect, it } from 'vitest'

import learnedLoop from '../../../../../src/features/track/utils/learnedLoop'

const depot: TrainZone = {
  name: 'Depot',
  sensor: 5,
  station: true,
  approach_speed: 12,
  stop_delay_s: 4,
  timeout_s: 45,
}

const lap = (
  sections: [number, number, number | null][],
  lap_ms = 40_000
): TrainLearn => ({
  state: 'done',
  problem: null,
  seen: sections.length,
  lap_ms,
  sections: sections.map(([address, entered_ms, cleared_ms]) => ({
    address,
    entered_ms,
    cleared_ms,
  })),
})

describe('learnedLoop', () => {
  it('makes a zone of each section in order, keeping the ones there were', () => {
    const loop = learnedLoop(
      lap([
        [7, 0, 1_000],
        [5, 10_000, 11_000],
        [9, 30_000, null],
      ]),
      [depot]
    )
    expect(loop.problems).toEqual([])
    expect(loop.zones).toEqual([
      depot,
      expect.objectContaining({ name: 'Section 9', sensor: 9 }),
      {
        name: 'Section 7',
        sensor: 7,
        station: false,
        approach_speed: 12,
        stop_delay_s: 4,
        timeout_s: 45,
      },
    ])
    expect(loop.lengths).toEqual([0.5, 0.25, 0.25])
    expect(loop.lead).toBe(0.25)
  })
  it('reports a section that never cleared, unless it was the last', () => {
    const loop = learnedLoop(
      lap([
        [1, 0, null],
        [2, 10_000, 12_000],
        [3, 20_000, null],
      ]),
      []
    )
    expect(loop.problems).toEqual([{ kind: 'never_cleared', address: 1 }])
  })
  it('reports a section still occupied two sections on', () => {
    const loop = learnedLoop(
      lap([
        [1, 0, 25_000],
        [2, 10_000, 12_000],
        [3, 20_000, 22_000],
        [4, 30_000, null],
      ]),
      []
    )
    expect(loop.problems).toEqual([{ kind: 'no_handover', address: 1 }])
  })
  it('reports a section seen twice, too few sections and too many', () => {
    expect(
      learnedLoop(
        lap([
          [1, 0, 1_000],
          [2, 10_000, 11_000],
          [1, 20_000, null],
        ]),
        []
      ).problems
    ).toEqual([{ kind: 'repeated', address: 1 }])
    expect(learnedLoop(lap([[1, 0, null]]), []).problems).toEqual([
      { kind: 'too_few', address: null },
    ])
    const many = Array.from(
      { length: 17 },
      (_, index): [number, number, number] => [
        index + 1,
        index * 1_000,
        index * 1_000 + 1_500,
      ]
    )
    expect(learnedLoop(lap(many), []).problems).toContainEqual({
      kind: 'too_many',
      address: null,
    })
  })
  it('has nothing to use from a lap with no time', () => {
    expect(learnedLoop(lap([], 0), []).problems).toEqual([
      { kind: 'too_few', address: null },
    ])
  })
})
