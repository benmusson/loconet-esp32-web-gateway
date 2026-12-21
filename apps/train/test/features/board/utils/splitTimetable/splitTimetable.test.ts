/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import splitTimetable from '../../../../../src/features/board/utils/splitTimetable'
import { trip } from '../../../../trip'

describe('splitTimetable', () => {
  it('takes out the trip under way', () => {
    const later = trip({ departs_in_ms: 60_000 })
    expect(
      splitTimetable({ state: 'running', timetable: [trip(), later] })
    ).toEqual({ underWay: trip(), departures: [later] })
  })
  it('lists every trip as a departure while boarding', () => {
    const next = trip({ departs_in_ms: 10_000 })
    expect(splitTimetable({ state: 'boarding', timetable: [next] })).toEqual({
      underWay: null,
      departures: [next],
    })
  })
  it('is empty without a timetable', () => {
    expect(splitTimetable({ state: 'stopped', timetable: [] })).toEqual({
      underWay: null,
      departures: [],
    })
  })
})
