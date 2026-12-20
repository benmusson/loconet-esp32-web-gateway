import { describe, expect, it } from 'vitest'

import { trainConfig } from '../../../../common/test/fixtures'
import zoneProgress, { HOLD, PLATFORM } from '../../../src/utils/zoneProgress'

const [station, plain] = trainConfig().zones
const running = { state: 'running' as const, mode: 'attract' as const }

describe('zoneProgress', () => {
  it('starts at the beginning of the zone', () => {
    expect(
      zoneProgress({
        train: running,
        zone: plain,
        travelMs: 5_000,
        elapsedMs: 0,
      })
    ).toBe(0)
  })
  it('glides forward and holds before the end', () => {
    const half = zoneProgress({
      train: running,
      zone: plain,
      travelMs: 5_000,
      elapsedMs: 2_500,
    })
    const late = zoneProgress({
      train: running,
      zone: plain,
      travelMs: 5_000,
      elapsedMs: 60_000,
    })
    expect(half).toBeGreaterThan(0.4)
    expect(half).toBeLessThan(HOLD)
    expect(late).toBe(HOLD)
  })
  it('only ever moves forward as time passes', () => {
    let last = -1
    for (let ms = 0; ms <= 8_000; ms += 250) {
      const progress = zoneProgress({
        train: running,
        zone: plain,
        travelMs: 5_000,
        elapsedMs: ms,
      })
      expect(progress).toBeGreaterThanOrEqual(last)
      last = progress
    }
  })
  it('pulls into the platform and waits there at a station', () => {
    const approaching = {
      state: 'approaching' as const,
      mode: 'attract' as const,
    }
    const dwelling = { state: 'dwelling' as const, mode: 'attract' as const }
    expect(
      zoneProgress({
        train: approaching,
        zone: station,
        travelMs: 5_000,
        elapsedMs: 1_000,
      })
    ).toBeLessThan(PLATFORM)
    expect(
      zoneProgress({
        train: dwelling,
        zone: station,
        travelMs: 5_000,
        elapsedMs: 9_000,
      })
    ).toBe(PLATFORM)
  })
  it('leaves the platform after the wait', () => {
    const progress = zoneProgress({
      train: running,
      zone: station,
      travelMs: 5_000,
      elapsedMs: 2_000 + 20_000 + 1_500,
    })
    expect(progress).toBeGreaterThan(PLATFORM)
    expect(progress).toBeLessThan(HOLD)
  })
  it('drives straight through stations by hand', () => {
    const manual = { state: 'running' as const, mode: 'manual' as const }
    expect(
      zoneProgress({
        train: manual,
        zone: station,
        travelMs: 5_000,
        elapsedMs: 60_000,
      })
    ).toBe(HOLD)
  })
})
