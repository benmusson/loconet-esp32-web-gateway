/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import workRates from '../../../../../src/features/performance/utils/workRates'
import reading from '../../reading'

describe('workRates', () => {
  it('reads runs, average and core time from the change between readings', () => {
    const later = reading({
      uptime_us: 12_000_000,
      timings: [
        { name: 'gateway_tick', count: 1200, total_us: 40_000, max_us: 900 },
      ],
    })
    expect(workRates(reading(), later)).toEqual([
      {
        name: 'gateway_tick',
        count: 200,
        average_us: 50,
        max_us: 900,
        busy: 0.005,
      },
    ])
  })

  it('counts nothing in a lone reading', () => {
    const [rate] = workRates(reading(), reading())
    expect(rate.count).toBe(0)
    expect(rate.average_us).toBe(0)
  })
})
