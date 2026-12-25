/* SPDX-License-Identifier: GPL-3.0-or-later */
import { train, trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'
import { DEFAULT_TRACK_GEOMETRY } from '../../../../../src/features/track/utils/trackGeometry'
import trainFraction from '../../../../../src/features/village/utils/trainFraction'
import { PLATFORM } from '../../../../../src/features/village/utils/zoneProgress'
import zoneSpan from '../../../../../src/features/village/utils/zoneSpan'

const config = trainConfig()
const span = (zone: number) =>
  zoneSpan(zone, config.zones, DEFAULT_TRACK_GEOMETRY)
const width = (zone: number) => span(zone).end - span(zone).start

function at(overrides: NonNullable<Parameters<typeof train>[0]>, now = 2_000) {
  return trainFraction(
    {
      train: train(overrides),
      trainAt: 0,
      zoneEntries: [{ zone: overrides.zone ?? 1, at: 0 }],
      departure: null,
    },
    config,
    DEFAULT_TRACK_GEOMETRY,
    now
  )
}

describe('trainFraction', () => {
  it('is null before the train is found', () => {
    expect(at({ zone: null })).toBeNull()
  })
  it('moves along its zone going forward', () => {
    const fraction = at({ state: 'running', zone: 1, speed: 40 }) ?? 0
    expect(fraction).toBeGreaterThan(span(1).start)
    expect(fraction).toBeLessThan(span(1).end)
  })
  it('moves from the end of its zone in reverse', () => {
    const fraction =
      at({ state: 'running', zone: 1, speed: 40, direction: 'reverse' }) ?? 0
    expect(fraction).toBeLessThan(span(1).end)
    expect(fraction).toBeGreaterThan(span(1).center)
  })
  it('stands at the platform while boarding', () => {
    expect(at({ state: 'boarding', zone: 2 })).toBeCloseTo(
      span(2).start + width(2) * PLATFORM
    )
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
        DEFAULT_TRACK_GEOMETRY,
        0,
        true
      )
    ).toBeCloseTo(span(3).center)
  })
})
