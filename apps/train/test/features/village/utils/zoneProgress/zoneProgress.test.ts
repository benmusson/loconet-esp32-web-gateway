/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import zoneProgress, {
  HOLD,
  PLATFORM,
} from '../../../../../src/features/village/utils/zoneProgress'

const passing = {
  travelMs: 5_000,
  elapsedMs: 0,
  stopping: false,
  standing: false,
  stopDelayMs: 2_000,
  departedMs: null,
}

describe('zoneProgress', () => {
  it('starts at the beginning of the zone', () => {
    expect(zoneProgress(passing)).toBe(0)
  })
  it('glides on and holds before the end', () => {
    const half = zoneProgress({ ...passing, elapsedMs: 2_500 })
    const late = zoneProgress({ ...passing, elapsedMs: 60_000 })
    expect(half).toBeGreaterThan(0.3)
    expect(half).toBeLessThan(HOLD)
    expect(late).toBe(HOLD)
  })
  it('eases to the platform when it stops here', () => {
    const stopping = { ...passing, stopping: true }
    const early = zoneProgress({ ...stopping, elapsedMs: 500 })
    expect(early).toBeGreaterThan(0)
    expect(early).toBeLessThan(PLATFORM)
    expect(zoneProgress({ ...stopping, elapsedMs: 9_000 })).toBe(PLATFORM)
  })
  it('stands at the platform', () => {
    expect(zoneProgress({ ...passing, standing: true, elapsedMs: 1 })).toBe(
      PLATFORM
    )
  })
  it('glides on from the platform after leaving', () => {
    const left = zoneProgress({ ...passing, departedMs: 1_000 })
    expect(left).toBeGreaterThan(PLATFORM)
    expect(left).toBeLessThan(HOLD)
  })
})
