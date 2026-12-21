/* SPDX-License-Identifier: GPL-3.0-or-later */
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import lapProgress from '../../../../../src/features/testLap/utils/lapProgress'

const zones = trainConfig().zones.slice(0, 3)

describe('lapProgress', () => {
  it('ticks zones whose sensor reported since the lap started', () => {
    const sensors = {
      1: {
        address: 1,
        source: 'aux' as const,
        state: 'off' as const,
        updated_ms: 5_000,
      },
      2: {
        address: 2,
        source: 'aux' as const,
        state: 'on' as const,
        updated_ms: 900,
      },
      3: {
        address: 3,
        source: 'aux' as const,
        state: 'on' as const,
        updated_ms: 1_000,
      },
    }
    expect(lapProgress(zones, sensors, 1_000)).toEqual([true, false, true])
  })
  it('leaves zones with no report unticked', () => {
    expect(lapProgress(zones, {}, 0)).toEqual([false, false, false])
  })
})
