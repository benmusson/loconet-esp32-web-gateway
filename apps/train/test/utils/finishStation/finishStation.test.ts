/* SPDX-License-Identifier: GPL-3.0-or-later */
import { train, trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import finishStation from '../../../src/utils/finishStation'
import { trip } from '../../trip'

const config = trainConfig()

describe('finishStation', () => {
  it('is the trip’s destination while finishing', () => {
    expect(
      finishStation(
        config,
        train({ finishing: true, zone: 5, timetable: [trip({ to: 2 })] })
      )
    ).toBe(2)
  })
  it('is the station it is boarding or arriving at', () => {
    expect(finishStation(config, train({ state: 'boarding', zone: 4 }))).toBe(4)
    expect(finishStation(config, train({ state: 'arriving', zone: 2 }))).toBe(2)
  })
  it('is the next station in its direction', () => {
    expect(finishStation(config, train({ state: 'running', zone: 3 }))).toBe(4)
    expect(
      finishStation(
        config,
        train({ state: 'running', zone: 3, direction: 'reverse' })
      )
    ).toBe(2)
  })
})
