/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import storedHistory from '../../../src/utils/storedHistory'

describe('storedHistory', () => {
  it('reads saved hits and the time the history starts', () => {
    const text = JSON.stringify({
      sensorHits: [
        { address: 3, at: 500 },
        { address: 'x', at: 1 },
      ],
      historySince: 1_700_000_000_000,
    })
    expect(storedHistory(text)).toEqual({
      sensorHits: [{ address: 3, at: 500 }],
      historySince: 1_700_000_000_000,
    })
  })
  it('starts empty without saved history', () => {
    expect(storedHistory(null)).toEqual({ sensorHits: [], historySince: null })
    expect(storedHistory('nonsense')).toEqual({
      sensorHits: [],
      historySince: null,
    })
  })
})
