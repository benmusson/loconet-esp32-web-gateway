/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import testLapStatus from '../../../../../src/features/testLap/utils/testLapStatus'

const lap = {
  started: true,
  running: false,
  answered: 0,
  total: 7,
  silent: [],
}

describe('testLapStatus', () => {
  it('says when the lap has not run', () => {
    expect(testLapStatus({ ...lap, started: false })).toBe('Not run yet')
  })
  it('counts the places while testing', () => {
    expect(testLapStatus({ ...lap, running: true, answered: 3 })).toBe(
      'Testing, 3 of 7'
    )
  })
  it('says when every place answered', () => {
    expect(testLapStatus({ ...lap, answered: 7 })).toBe('Every place answered')
  })
  it('names one silent place and counts more', () => {
    expect(testLapStatus({ ...lap, answered: 6, silent: ['Bridge'] })).toBe(
      'No answer from Bridge'
    )
    expect(
      testLapStatus({ ...lap, answered: 5, silent: ['Bridge', 'Mill'] })
    ).toBe('No answer from 2 places')
  })
})
