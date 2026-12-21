/* SPDX-License-Identifier: GPL-3.0-or-later */
import { train, trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import tripProgress from '../../../../../src/features/status/utils/tripProgress'
import { trip } from '../../../../trip'

const config = trainConfig()

describe('tripProgress', () => {
  it('grows zone by zone from one station to the next', () => {
    const leaving = tripProgress(
      train({ state: 'running', zone: 2, timetable: [trip()] }),
      config
    )
    const between = tripProgress(
      train({ state: 'running', zone: 3, timetable: [trip()] }),
      config
    )
    expect(leaving).toBeGreaterThan(0)
    expect(between).toBeCloseTo(0.5)
    expect(between).toBeGreaterThan(leaving ?? 1)
  })
  it('is full while arriving', () => {
    expect(
      tripProgress(
        train({ state: 'arriving', zone: 4, timetable: [trip()] }),
        config
      )
    ).toBe(1)
  })
  it('counts backwards when running in reverse', () => {
    expect(
      tripProgress(
        train({
          state: 'running',
          zone: 3,
          direction: 'reverse',
          timetable: [trip({ from: 4, to: 2, direction: 'reverse' })],
        }),
        config
      )
    ).toBeCloseTo(0.5)
  })
  it('is null while the train is not between stations', () => {
    expect(
      tripProgress(train({ state: 'boarding', zone: 2 }), config)
    ).toBeNull()
    expect(tripProgress(train(), config)).toBeNull()
  })
})
