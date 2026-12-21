/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import tripKind, {
  tripExtras,
} from '../../../../../src/features/board/utils/tripKind'
import { trip } from '../../../../trip'

describe('tripKind', () => {
  it('calls a plain trip regular', () => {
    expect(tripKind(trip(), 8)).toBe('Regular')
  })
  it('names the pace and what is special', () => {
    expect(tripKind(trip({ pace: 'express', direction: 'reverse' }), 8)).toBe(
      'Express, in reverse, the long way round'
    )
    expect(tripKind(trip({ pace: 'leisurely', laps: 2 }), 8)).toBe(
      'Leisurely, 2 laps of the village first'
    )
  })
  it('lists the extras in short words', () => {
    expect(tripExtras(trip({ from: 4, to: 2, laps: 1 }), 8)).toEqual([
      'the long way round',
      '1 lap of the village first',
    ])
    expect(tripExtras(trip({ from: null }), 8)).toEqual([])
  })
})
