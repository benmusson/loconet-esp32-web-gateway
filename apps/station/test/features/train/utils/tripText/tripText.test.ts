/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainTrip } from '@loconet-web-gateway/api'
import { describe, expect, it } from 'vitest'
import tripText from '../../../../../src/features/train/utils/tripText'

const trip: TrainTrip = {
  from: 2,
  to: 4,
  direction: 'forward',
  pace: 'express',
  laps: 0,
  departs_in_ms: 30_000,
  arrives_in_ms: 90_000,
}

describe('tripText', () => {
  it('says when the trip leaves', () => {
    expect(tripText(trip, 0, 0)).toBe('Express, leaves in 30 s')
  })
  it('says when it arrives once it has left', () => {
    expect(tripText({ ...trip, departs_in_ms: null }, 0, 10_000)).toBe(
      'Express, arrives in 1 min 20 s'
    )
  })
  it('counts extra laps and missing estimates', () => {
    expect(
      tripText(
        { ...trip, departs_in_ms: null, arrives_in_ms: null, laps: 2 },
        0,
        0
      )
    ).toBe('Express, arrival not timed yet, 2 extra laps')
  })
})
