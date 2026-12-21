/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import learnedLapComplete from '../../../../../src/features/setup/utils/learnedLapComplete'

const learned = [
  { address: 1, at: 1_000 },
  { address: 2, at: 5_000 },
  { address: 3, at: 9_000 },
]

describe('learnedLapComplete', () => {
  it('is complete once the train arrives at the first spot again', () => {
    expect(
      learnedLapComplete(learned, [...learned, { address: 1, at: 12_000 }])
    ).toBe(true)
  })
  it('is not complete before that', () => {
    expect(learnedLapComplete(learned, learned)).toBe(false)
  })
  it('needs at least two spots', () => {
    expect(
      learnedLapComplete(learned.slice(0, 1), [{ address: 1, at: 12_000 }])
    ).toBe(false)
  })
})
