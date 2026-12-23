/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import cpuLoad from '../../../../../src/features/performance/utils/cpuLoad'
import reading from '../../reading'

const later = reading({
  uptime_us: 12_000_000,
  tasks: [
    {
      name: 'gateway',
      core: -1,
      stack_size: 7168,
      min_free_stack: 4464,
      run_time_us: 180_000,
    },
    {
      name: 'wifi',
      core: 0,
      stack_size: 0,
      min_free_stack: 2896,
      run_time_us: 90_000,
    },
    {
      name: 'IDLE0',
      core: 0,
      stack_size: 1536,
      min_free_stack: 924,
      run_time_us: 10_500_000,
    },
    {
      name: 'IDLE1',
      core: 1,
      stack_size: 1536,
      min_free_stack: 920,
      run_time_us: 11_400_000,
    },
  ],
})

describe('cpuLoad', () => {
  it('takes each core’s load from its idle task and shares out the rest', () => {
    const load = cpuLoad(reading(), later)
    expect(load?.interval_us).toBe(2_000_000)
    expect(load?.cores[0].load).toBeCloseTo(0.25)
    expect(load?.cores[1].load).toBeCloseTo(0.05)
    expect(load?.cores[0].tasks).toEqual([{ name: 'wifi', share: 0.02 }])
    expect(load?.cores[1].tasks).toEqual([])
    expect(load?.either).toEqual([{ name: 'gateway', share: 0.02 }])
  })

  it('has nothing to say across a restart', () => {
    expect(cpuLoad(later, reading())).toBeNull()
  })
})
