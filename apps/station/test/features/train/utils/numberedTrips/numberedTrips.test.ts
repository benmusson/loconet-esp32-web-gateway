/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainTrip } from '@loconet-web-gateway/api'
import { describe, expect, it } from 'vitest'
import numberedTrips from '../../../../../src/features/train/utils/numberedTrips'

const trip: TrainTrip = {
  from: 2,
  to: 4,
  direction: 'forward',
  pace: 'regular',
  laps: 0,
  departs_in_ms: null,
  arrives_in_ms: null,
}

describe('numberedTrips', () => {
  it('numbers trips on from those completed', () => {
    const numbers = numberedTrips({
      timetable: [trip, { ...trip, from: 4, to: 2 }],
      trips: 7,
    }).map((numbered) => numbered.number)
    expect(numbers).toEqual([8, 9])
  })
})
