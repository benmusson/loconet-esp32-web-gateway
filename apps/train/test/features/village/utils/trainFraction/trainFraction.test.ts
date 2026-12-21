/* SPDX-License-Identifier: GPL-3.0-or-later */
import { train, trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import trainFraction from '../../../../../src/features/village/utils/trainFraction'
import { PLATFORM } from '../../../../../src/features/village/utils/zoneProgress'

const config = trainConfig()

function at(overrides: NonNullable<Parameters<typeof train>[0]>, now = 2_000) {
  return trainFraction(
    {
      train: train(overrides),
      trainAt: 0,
      zoneEntries: [{ zone: overrides.zone ?? 1, at: 0 }],
      departure: null,
    },
    config,
    now
  )
}

describe('trainFraction', () => {
  it('is null before the train is found', () => {
    expect(at({ zone: null })).toBeNull()
  })
  it('moves along its zone going forward', () => {
    const fraction = at({ state: 'running', zone: 1, speed: 40 }) ?? 0
    expect(fraction).toBeGreaterThan(0)
    expect(fraction).toBeLessThan(1 / 8)
  })
  it('moves from the end of its zone in reverse', () => {
    const fraction =
      at({ state: 'running', zone: 1, speed: 40, direction: 'reverse' }) ?? 0
    expect(fraction).toBeLessThan(1 / 8)
    expect(fraction).toBeGreaterThan(1 / 16)
  })
  it('stands at the platform while boarding', () => {
    expect(at({ state: 'boarding', zone: 2 })).toBeCloseTo((1 + PLATFORM) / 8)
  })
  it('sits in the middle of the zone with less motion', () => {
    expect(
      trainFraction(
        {
          train: train({ state: 'running', zone: 3 }),
          trainAt: 0,
          zoneEntries: [],
          departure: null,
        },
        config,
        0,
        true
      )
    ).toBeCloseTo(2.5 / 8)
  })
})
