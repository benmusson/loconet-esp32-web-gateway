/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import learnSpots from '../../../../../src/features/setup/utils/learnSpots'

describe('learnSpots', () => {
  it('lists each spot once, in the order the train arrived', () => {
    const seen = [
      { address: 9, at: 500 },
      { address: 6, at: 2_000 },
      { address: 7, at: 3_000 },
      { address: 6, at: 9_000 },
      { address: 8, at: 4_000 },
    ]
    expect(learnSpots(seen, 1_000)).toEqual([
      { address: 6, at: 2_000 },
      { address: 7, at: 3_000 },
      { address: 8, at: 4_000 },
    ])
  })
  it('is empty before the train reaches a spot', () => {
    expect(learnSpots([{ address: 3, at: 100 }], 1_000)).toEqual([])
  })
})
